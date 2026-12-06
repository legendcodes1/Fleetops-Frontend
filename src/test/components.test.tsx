import { useState } from 'react'
import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AccountStateToggle, AppShell, Button, CheckboxField, CompletionChecklist, ConfirmationDialog, DataTable, Drawer, EntitySelect, FormField, Modal, Pagination, PasswordInput, RoleOptionCard, SearchInput, SegmentedControl, SidebarNavigation, SparklineMetric, TextInput, Toast, WorkflowStepper } from '../components/ui'

beforeAll(() => {
  // jsdom has no native dialog implementation. Browser focus trapping is native.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

describe('FleetOps component interactions', () => {
  it('does not submit forms by default and blocks loading actions', async () => {
    const submit = vi.fn(event => event.preventDefault())
    const click = vi.fn()
    render(<form onSubmit={submit}><Button>Normal action</Button><Button loading onClick={click}>Saving</Button></form>)
    await userEvent.click(screen.getByRole('button', { name: 'Normal action' }))
    await userEvent.click(screen.getByRole('button', { name: 'Saving' }))
    expect(submit).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })
  it('links labels, required state, and validation to form controls', () => {
    render(<FormField label="Asset name" required error="Name is required">{props => <TextInput {...props} />}</FormField>)
    const input = screen.getByRole('textbox', { name: 'Asset name' })
    expect(input).toBeRequired()
    expect(input).toHaveAccessibleDescription('Name is required')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })
  it('updates and clears search text', async () => {
    function SearchExample() { const [value, setValue] = useState(''); return <SearchInput value={value} onValueChange={setValue} /> }
    render(<SearchExample />)
    await userEvent.type(screen.getByRole('searchbox'), 'pump')
    expect(screen.getByRole('searchbox')).toHaveValue('pump')
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })
  it('reveals passwords without submitting a form', async () => {
    render(<PasswordInput defaultValue="secret" requirements="Use at least 12 characters" />)
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAccessibleDescription('Use at least 12 characters')
  })
  it('supports keyboard radio selection and disabled choices', async () => {
    function Example() { const [value, setValue] = useState('all'); return <SegmentedControl label="Status" value={value} onValueChange={setValue} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed', disabled: true }]} /> }
    render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Open' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Closed' })).toBeDisabled()
  })
  it('selects table rows without dropping selections on other pages and requests sorting', async () => {
    const selection = vi.fn(), sort = vi.fn()
    render(<DataTable label="Assets" columns={[{ id: 'name', header: 'Name', sortKey: 'name', render: row => row.name }]} rows={[{ id: 'a', name: 'Pump' }, { id: 'b', name: 'Motor' }]} getRowId={row => row.id} selectedIds={['outside', 'a']} onSelectionChange={selection} sort={{ key: 'name', direction: 'asc' }} onSortChange={sort} />)
    expect(screen.getByRole('checkbox', { name: 'Select all visible records' })).toBePartiallyChecked()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all visible records' }))
    expect(selection).toHaveBeenLastCalledWith(['outside', 'a', 'b'])
    await userEvent.click(screen.getByRole('button', { name: /Name/ }))
    expect(sort).toHaveBeenCalledWith({ key: 'name', direction: 'desc' })
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending')
  })
  it('activates interactive rows with the keyboard without intercepting row buttons', async () => {
    const activate = vi.fn(), action = vi.fn()
    render(<DataTable label="Interactive records" columns={[{ id: 'name', header: 'Name', render: row => <><span>{row.name}</span><Button onClick={action}>Row action</Button></> }]} rows={[{ id: 'one', name: 'Record One' }]} getRowId={row => row.id} activeRowId="one" onRowActivate={activate} />)
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    expect(action).toHaveBeenCalledOnce()
    expect(activate).not.toHaveBeenCalled()
    const row = screen.getByRole('row', { name: /Record One/ })
    expect(row).toHaveAttribute('aria-selected', 'true')
    row.focus()
    await userEvent.keyboard(' ')
    expect(activate).toHaveBeenCalledWith({ id: 'one', name: 'Record One' })
  })
  it('renders table loading, empty, and error feedback', () => {
    const props = { label: 'Assets', columns: [{ id: 'name', header: 'Name', render: (row: string) => row }], rows: [], getRowId: (row: string) => row }
    const { rerender } = render(<DataTable {...props} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    rerender(<DataTable {...props} />)
    expect(screen.getByRole('status')).toHaveTextContent('No records')
    rerender(<DataTable {...props} error="Unable to fetch assets" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to fetch assets')
  })
  it('handles pagination boundaries and resets page after changing page size', async () => {
    const page = vi.fn(), size = vi.fn()
    const { rerender } = render(<Pagination page={1} pageSize={20} total={45} onPageChange={page} onPageSizeChange={size} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Last page' }))
    expect(page).toHaveBeenLastCalledWith(3)
    await userEvent.selectOptions(screen.getByRole('combobox'), '50')
    expect(size).toHaveBeenCalledWith(50)
    expect(page).toHaveBeenLastCalledWith(1)
    rerender(<Pagination page={1} pageSize={20} total={0} onPageChange={page} />)
    expect(screen.getByText('Showing 0–0 of 0')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })
  it('synchronizes modal state and handles Escape, confirmation, and busy dismissal', async () => {
    const close = vi.fn(), confirm = vi.fn()
    const { rerender } = render(<ConfirmationDialog title="Retire asset" open onClose={close} onConfirm={confirm} destructive>Retire this pump?</ConfirmationDialog>)
    const dialog = screen.getByRole('dialog', { name: 'Retire asset' })
    expect(document.body.style.overflow).toBe('hidden')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(confirm).toHaveBeenCalledOnce()
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(close).toHaveBeenCalledOnce()
    rerender(<ConfirmationDialog title="Retire asset" open busy onClose={close} onConfirm={confirm}>Saving</ConfirmationDialog>)
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(close).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    rerender(<Modal title="Retire asset" open={false} onClose={close}>Done</Modal>)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('')
  })
  it('renders drawers with labeled dialog semantics', () => {
    render(<Drawer title="Edit access" description="Update user permissions" open onClose={() => {}}>Access form</Drawer>)
    expect(screen.getByRole('dialog', { name: 'Edit access' })).toHaveAccessibleDescription('Update user permissions')
  })
  it('restores focus to the opener when a drawer unmounts', async () => {
    function Example() {
      const [open, setOpen] = useState(false)
      return <><Button onClick={() => setOpen(true)}>Edit account</Button>{open && <Drawer open title="Edit account access" onClose={() => setOpen(false)}><Button onClick={() => setOpen(false)}>Done</Button></Drawer>}</>
    }
    render(<Example />)
    const opener = screen.getByRole('button', { name: 'Edit account' })
    await userEvent.click(opener)
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(opener).toHaveFocus()
  })
  it('exposes checkbox, switch, checklist, and role selection changes', async () => {
    const toggle = vi.fn(), checklist = vi.fn(), role = vi.fn()
    render(<><CheckboxField label="Accept policy" /><AccountStateToggle checked onChange={toggle} /><CompletionChecklist items={[{ id: 'pressure', label: 'Pressure test' }]} checkedIds={[]} onChange={checklist} /><RoleOptionCard name="role" value="admin" label="Administrator" checked={false} onChange={role} /></>)
    await userEvent.click(screen.getByRole('switch'))
    expect(toggle).toHaveBeenCalledWith(false)
    await userEvent.click(screen.getByLabelText('Pressure test'))
    expect(checklist).toHaveBeenCalledWith(['pressure'])
    await userEvent.click(screen.getByRole('radio'))
    expect(role).toHaveBeenCalledWith('admin')
  })
  it('renders async entity lookup states and emits the chosen ID', async () => {
    const change = vi.fn()
    const { rerender } = render(<EntitySelect label="Technician" value="" onValueChange={change} options={[]} loading />)
    expect(screen.getByRole('combobox')).toBeDisabled()
    expect(screen.getByRole('combobox')).toHaveAccessibleDescription('Loading records…')
    rerender(<EntitySelect label="Technician" value="" onValueChange={change} options={[{ value: '4', label: 'Dave Miller' }]} />)
    await userEvent.selectOptions(screen.getByRole('combobox'), '4')
    expect(change).toHaveBeenCalledWith('4')
  })
  it('renders current workflow state, trend data, and dismissible notifications', async () => {
    const dismiss = vi.fn()
    render(<><WorkflowStepper steps={[{ id: 'open', label: 'Open' }, { id: 'assigned', label: 'Assigned' }]} currentId="assigned" /><SparklineMetric label="Load" value="90%" data={[4, 4, 4]} /><Toast open title="Saved" onDismiss={dismiss}>Changes committed</Toast></>)
    expect(screen.getByText('Assigned').closest('li')).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('img', { name: 'Load: 4, 4, 4' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(dismiss).toHaveBeenCalledOnce()
  })
  it('supports mobile navigation disclosure and route-aware links', async () => {
    render(<MemoryRouter initialEntries={['/assets']}><AppShell navigation={close => <SidebarNavigation items={[{ to: '/assets', label: 'Assets' }, { to: '/orders', label: 'Orders' }]} onNavigate={close} />} header={<div>Header</div>}>Content</AppShell></MemoryRouter>)
    const toggle = screen.getByRole('button', { name: 'Open navigation' })
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' })
    expect(within(nav).getByRole('link', { name: 'Assets' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(nav).getByRole('link', { name: 'Orders' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})
