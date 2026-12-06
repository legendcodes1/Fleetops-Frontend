import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { AppProviders } from '../app/providers/AppProviders'
import { AppRouter } from '../app/router/AppRouter'
import { passwordRules, validatePasswordChange } from '../features/account/accountData'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

function renderAccount() {
  render(<AppProviders><MemoryRouter initialEntries={['/settings']}><AppRouter /></MemoryRouter></AppProviders>)
}

const validPassword = 'StrongPassword123!'

describe('Account password rules', () => {
  it('enforces the mockup length, character rules, and confirmation', () => {
    expect(passwordRules.every(rule => rule.test('Aa1!' + 'x'.repeat(8)))).toBe(true)
    expect(passwordRules.every(rule => rule.test('Aa1!' + 'x'.repeat(124)))).toBe(true)
    expect(passwordRules.every(rule => rule.test('Aa1!' + 'x'.repeat(125)))).toBe(false)
    for (const password of ['TooShort1!', 'alllowercase123!', 'ALLUPPERCASE123!', 'MissingDigitHere!', 'MissingSymbol123']) {
      expect(validatePasswordChange({ currentPassword: 'CurrentDemo123!', newPassword: password, confirmPassword: password }).newPassword).toBeTruthy()
    }
    expect(validatePasswordChange({ currentPassword: '', newPassword: validPassword, confirmPassword: validPassword }).currentPassword).toBeTruthy()
    expect(validatePasswordChange({ currentPassword: 'CurrentDemo123!', newPassword: validPassword, confirmPassword: `${validPassword} ` }).confirmPassword).toBe('Passwords do not match.')
    expect(validatePasswordChange({ currentPassword: 'CurrentDemo123!', newPassword: validPassword, confirmPassword: validPassword })).toEqual({})
  })
})

describe('My Account & Security', () => {
  it('renders read-only identity details in the shared account shell', () => {
    renderAccount()
    expect(screen.getByRole('heading', { name: 'My Account & Security' })).toBeInTheDocument()
    expect(screen.getByText('m.jensen@fleetops.internal')).toBeInTheDocument()
    expect(screen.getByText('a4f91c20-8e3b-4d12-9a01-000000004409')).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Email' })).not.toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' })
    expect(within(nav).getByRole('link', { name: 'My Account' })).toHaveAttribute('aria-current', 'page')
  })

  it('reveals each password independently and updates the live requirement checklist', async () => {
    renderAccount()
    const current = screen.getByLabelText(/^Current Password/)
    const next = screen.getByLabelText(/^New Password/)
    const confirm = screen.getByLabelText(/^Confirm New Password/)
    await userEvent.click(screen.getByRole('button', { name: 'Show current password' }))
    expect(current).toHaveAttribute('type', 'text')
    expect(next).toHaveAttribute('type', 'password')
    expect(confirm).toHaveAttribute('type', 'password')
    await userEvent.type(next, validPassword)
    const rules = screen.getByRole('list', { name: 'Password complexity requirements' })
    for (const item of within(rules).getAllByRole('listitem')) expect(item).toHaveTextContent(/^Met:/)
    expect(next).toHaveAccessibleDescription(/Password Complexity Requirements/)
    await userEvent.type(confirm, 'DifferentPassword123!')
    expect(confirm).toHaveAccessibleDescription('Passwords do not match.')
    await userEvent.clear(confirm)
    await userEvent.type(confirm, validPassword)
    expect(confirm).not.toHaveAttribute('aria-invalid')
  })

  it('blocks invalid submission and focuses the first missing field', async () => {
    renderAccount()
    await userEvent.click(screen.getByRole('button', { name: 'Update Password' }))
    const current = screen.getByLabelText(/^Current Password/)
    expect(current).toHaveFocus()
    expect(current).toHaveAccessibleDescription('Enter your current password.')
    const next = screen.getByLabelText(/^New Password/)
    expect(next).toHaveAccessibleDescription(/Meet all five password complexity requirements/)
    expect(next).toHaveAccessibleDescription(/Password Complexity Requirements/)
    expect(screen.getByLabelText(/^Confirm New Password/)).toHaveAccessibleDescription('Confirm your new password.')
  })

  it('validates a password update without storing credentials and clears all inputs', async () => {
    renderAccount()
    await userEvent.type(screen.getByLabelText(/^Current Password/), 'CurrentDemo123!')
    await userEvent.type(screen.getByLabelText(/^New Password/), validPassword)
    await userEvent.type(screen.getByLabelText(/^Confirm New Password/), validPassword)
    await userEvent.click(screen.getByRole('button', { name: 'Show new password' }))
    await userEvent.click(screen.getByRole('button', { name: 'Update Password' }))
    expect(screen.getByText('Password update request validated (demo mode). No credentials were changed.')).toBeInTheDocument()
    for (const label of [/^Current Password/, /^New Password/, /^Confirm New Password/]) {
      expect(screen.getByLabelText(label)).toHaveValue('')
      expect(screen.getByLabelText(label)).toHaveAttribute('type', 'password')
    }
    expect(screen.getByRole('status')).toHaveTextContent('No credentials were stored or changed.')
  })

  it('preserves input when sign-out is cancelled and clears it after confirmation', async () => {
    renderAccount()
    await userEvent.type(screen.getByLabelText(/^Current Password/), 'CurrentDemo123!')
    const opener = screen.getByRole('button', { name: 'Sign Out All Sessions' })
    await userEvent.click(opener)
    const dialog = screen.getByRole('dialog', { name: 'Sign Out All Sessions?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByLabelText(/^Current Password/)).toHaveValue('CurrentDemo123!')
    expect(opener).toHaveFocus()
    await userEvent.click(opener)
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Revoke All Sessions' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/^Current Password/)).toHaveValue('')
    expect(screen.getByRole('status')).toHaveTextContent('No live access or refresh tokens were revoked.')
  })
})
