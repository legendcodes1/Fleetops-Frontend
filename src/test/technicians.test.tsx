import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { AppProviders } from '../app/providers/AppProviders'
import { AppRouter } from '../app/router/AppRouter'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

function renderDirectory() {
  render(<AppProviders><MemoryRouter initialEntries={['/technicians']}><AppRouter /></MemoryRouter></AppProviders>)
}

describe('Technician directory page', () => {
  it('searches name, email, and specialization and filters manual availability', async () => {
    renderDirectory()
    expect(screen.getByRole('heading', { name: 'Technician Directory & Availability' })).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), 'hydraulics')
    expect(screen.getByRole('table')).toHaveTextContent('Dave Miller')
    expect(screen.getByRole('table')).not.toHaveTextContent('R. Chen')
    await userEvent.clear(screen.getByRole('searchbox'))
    await userEvent.click(screen.getByRole('radio', { name: '1: Unavailable' }))
    expect(screen.getByRole('table')).toHaveTextContent('R. Chen')
    expect(screen.getByRole('table')).not.toHaveTextContent('Dave Miller')
    await userEvent.type(screen.getByRole('searchbox'), 'no-matching-person')
    expect(screen.getByText('No technicians match your search or availability filter.')).toBeInTheDocument()
  })

  it('sorts and paginates the loaded directory', async () => {
    renderDirectory()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Showing 6–6 of 6')).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '10')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Sort' }), 'availability')
    expect(screen.getAllByRole('row').at(-1)).toHaveTextContent('R. Chen')
    await userEvent.click(screen.getByRole('button', { name: 'Sort descending' }))
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('R. Chen')
  })

  it('opens the drawer from the keyboard and discards cancelled changes', async () => {
    renderDirectory()
    const row = screen.getByRole('row', { name: /Dave Miller/ })
    row.focus()
    await userEvent.keyboard('{Enter}')
    const dialog = screen.getByRole('dialog', { name: 'Edit Technician' })
    expect(within(dialog).getByRole('textbox', { name: 'Full Name' })).toHaveValue('Dave Miller')
    expect(dialog).toHaveTextContent('If-Match: "0x0000000004B21F"')
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Full Name' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Full Name' }), 'Unsaved name')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('table')).toHaveTextContent('Dave Miller')
    expect(screen.getByRole('table')).not.toHaveTextContent('Unsaved name')
    expect(row).toHaveFocus()
  })

  it('saves manual availability and shares edited names with existing work orders', async () => {
    renderDirectory()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Dave Miller' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit Technician' })
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Full Name' }))
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Full Name' }), 'Dave Miller Lead')
    await userEvent.click(within(dialog).getByRole('radio', { name: '1: Unavailable' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const row = screen.getByRole('row', { name: /Dave Miller Lead/ })
    expect(row).toHaveTextContent('1: Unavailable')
    await userEvent.click(screen.getByRole('link', { name: 'Work Orders' }))
    const order = screen.getByRole('row', { name: /WO-1042/ })
    expect(order).toHaveTextContent('Dave Miller Lead')
    expect(order).toHaveTextContent('InProgress')
  })

  it('validates required fields and duplicate email addresses in the drawer', async () => {
    renderDirectory()
    await userEvent.click(screen.getByRole('button', { name: 'Edit Dave Miller' }))
    const name = screen.getByRole('textbox', { name: 'Full Name' })
    await userEvent.clear(name)
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(name).toHaveAccessibleDescription('Enter a full name between 1 and 200 characters.')
    expect(name).toHaveFocus()
    await userEvent.type(name, 'Dave Miller')
    const email = screen.getByRole('textbox', { name: 'Email Address' })
    await userEvent.clear(email)
    await userEvent.type(email, 's.kowalski@fleetops.internal')
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(email).toHaveAccessibleDescription('A technician with this email address already exists.')
  })

  it('gates creation by preview role and makes a new technician available for assignment', async () => {
    renderDirectory()
    expect(screen.getByRole('button', { name: 'Add Technician' })).toBeDisabled()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Active role' }), 'Administrator')
    await userEvent.click(screen.getByRole('button', { name: 'Add Technician' }))
    const dialog = screen.getByRole('dialog', { name: 'Add Technician' })
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Full Name' }), 'Zoe Field')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Email Address' }), 'zoe.field@example.com')
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Specialization' }), 'Instrumentation')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add Technician' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveTextContent('Zoe Field')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Work Orders' }))
    await userEvent.click(screen.getByRole('button', { name: 'Assign Tech' }))
    expect(within(screen.getByRole('dialog', { name: 'Assign Technician' })).getByRole('option', { name: /Zoe Field/ })).toBeInTheDocument()
  })
})
