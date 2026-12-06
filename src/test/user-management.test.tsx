import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { AdministrationPage } from '../features/administration/AdministrationPage'
import { initialAccounts, isLastEnabledAdministrator, validateNewAccount } from '../features/administration/userManagementData'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

describe('User management', () => {
  it('renders and filters sample accounts by email or role with empty feedback', async () => {
    render(<AdministrationPage />)
    expect(screen.getByRole('heading', { name: 'User Access & Account Management' })).toBeInTheDocument()
    const search = screen.getByRole('searchbox', { name: 'Filter accounts' })
    await userEvent.type(search, 'Supervisor')
    expect(screen.getByRole('table')).toHaveTextContent('m.jensen@fleetops.internal')
    expect(screen.getByRole('table')).not.toHaveTextContent('d.miller@fleetops.internal')
    await userEvent.clear(search)
    await userEvent.type(search, 'does-not-exist')
    expect(screen.getByText('No accounts match your search.')).toBeInTheDocument()
  })

  it('validates registered-domain emails, duplicates, and password complexity', () => {
    expect(validateNewAccount('person@example.com', 'short', [])).toHaveProperty('email')
    expect(validateNewAccount('PERSON@fleetops.internal', 'StrongPass123!', ['person@fleetops.internal'])).toHaveProperty('email')
    expect(validateNewAccount('person@fleetops.internal', 'abcdefghijkl', [])).toHaveProperty('password')
    expect(validateNewAccount('person@fleetops.internal', 'StrongPass123!', [])).toEqual({})
  })

  it('creates an account, clears its password form, and paginates actual records', async () => {
    render(<AdministrationPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Create User Account' }))
    const dialog = screen.getByRole('dialog', { name: 'Create User Account' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Provision Account' }))
    expect(within(dialog).getByRole('textbox', { name: 'User Email / Enterprise SSO Identifier' })).toHaveAccessibleDescription('Use a valid fleetops.internal email address.')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'User Email / Enterprise SSO Identifier' }), 'new.user@fleetops.internal')
    await userEvent.type(within(dialog).getByLabelText('Initial Password', { exact: false }), 'StrongPass123!')
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Bind to Technician Record (Optional)' }), '12')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Provision Account' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveTextContent('new.user@fleetops.internal')
    expect(screen.getByRole('status')).toHaveTextContent('No credentials were stored or email sent')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '5')
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Showing 6–6 of 6')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Create User Account' }))
    expect(screen.getByLabelText('Initial Password', { exact: false })).toHaveValue('')
  })

  it('rejects duplicate email creation through the form', async () => {
    render(<AdministrationPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Create User Account' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'User Email / Enterprise SSO Identifier' }), 'D.MILLER@fleetops.internal')
    await userEvent.type(screen.getByLabelText('Initial Password', { exact: false }), 'StrongPass123!')
    await userEvent.click(screen.getByRole('button', { name: 'Provision Account' }))
    expect(screen.getByText('An account with this email already exists.')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('loads the selected account, saves role and technician changes, and updates status', async () => {
    render(<AdministrationPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Edit access for d.miller@fleetops.internal' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit User Access' })
    expect(dialog).toHaveAccessibleDescription('d.miller@fleetops.internal')
    expect(within(dialog).getByRole('radio', { name: /^Technician$/ })).toBeChecked()
    expect(within(dialog).getByRole('combobox', { name: 'Technician Record Binding' })).toHaveValue('4')
    await userEvent.click(within(dialog).getByRole('radio', { name: /^Supervisor$/ }))
    await userEvent.selectOptions(within(dialog).getByRole('combobox'), '12')
    await userEvent.click(within(dialog).getByRole('switch'))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save Access Changes' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const row = screen.getByRole('row', { name: /d\.miller@fleetops\.internal/ })
    expect(row).toHaveTextContent('Supervisor')
    expect(row).toHaveTextContent('Marcus Vance')
    expect(row).toHaveTextContent('Disabled')
    expect(screen.getByRole('region', { name: 'Identity metrics' })).toHaveTextContent('3 Active Records')
  })

  it('cancels unsaved changes and can enable a disabled account', async () => {
    render(<AdministrationPage />)
    const open = () => screen.getByRole('button', { name: 'Enable account for former.contractor@fleetops.internal' })
    await userEvent.click(open())
    await userEvent.click(screen.getByRole('switch'))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await userEvent.click(open())
    expect(screen.getByRole('switch')).not.toBeChecked()
    await userEvent.click(screen.getByRole('switch'))
    await userEvent.click(screen.getByRole('button', { name: 'Save Access Changes' }))
    expect(screen.getByRole('button', { name: 'Edit access for former.contractor@fleetops.internal' })).toBeInTheDocument()
  })

  it('protects the signed-in and last enabled administrator', async () => {
    expect(isLastEnabledAdministrator(initialAccounts[0], initialAccounts)).toBe(true)
    expect(isLastEnabledAdministrator(initialAccounts[0], [...initialAccounts, { ...initialAccounts[0], id: 'another-admin' }])).toBe(false)
    render(<AdministrationPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Edit access for admin.kramer@fleetops.internal' }))
    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.getByRole('radio', { name: /^Supervisor$/ })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /^Technician$/ })).toBeDisabled()
  })

  it('requires confirmation before previewing a password reset', async () => {
    render(<AdministrationPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Reset password for m.jensen@fleetops.internal' }))
    const dialog = screen.getByRole('dialog', { name: 'Reset Password' })
    expect(dialog).toHaveTextContent('m.jensen@fleetops.internal')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Preview Password Reset' }))
    expect(screen.getByRole('status')).toHaveTextContent('No reset email was sent')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
