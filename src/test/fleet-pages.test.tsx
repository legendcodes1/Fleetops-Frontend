import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { AssetsPage } from '../features/assets/AssetsPage'
import { WorkOrdersPage } from '../features/work-orders/WorkOrdersPage'
import { FleetPreviewProvider } from '../features/fleet/FleetPreviewProvider'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

function renderFleet(path: string) {
  render(<FleetPreviewProvider><MemoryRouter initialEntries={[path]}><Routes><Route path="/assets" element={<AssetsPage />} /><Route path="/work-orders" element={<WorkOrdersPage />} /></Routes></MemoryRouter></FleetPreviewProvider>)
}

describe('Asset and work order pages', () => {
  it('filters assets by lifecycle and search and paginates actual records', async () => {
    renderFleet('/assets')
    await userEvent.click(screen.getByRole('radio', { name: 'Maintenance (1)' }))
    expect(screen.getByRole('table')).toHaveTextContent('Conveyor Drive Motor CM-4')
    expect(screen.getByRole('table')).not.toHaveTextContent('Primary Hydraulic Pump Unit 01')
    await userEvent.click(screen.getByRole('radio', { name: 'All (4)' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '2')
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Showing 3–4 of 4')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), 'no-such-equipment')
    expect(screen.getByText('No assets match your filters.')).toBeInTheDocument()
  })

  it('registers and deletes equipment without linked work orders', async () => {
    renderFleet('/assets')
    await userEvent.click(screen.getByRole('button', { name: 'Register New Asset' }))
    await userEvent.click(screen.getByRole('button', { name: 'Register Asset' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter an equipment name')
    await userEvent.type(screen.getByRole('textbox', { name: 'Equipment Name' }), 'Test Generator')
    await userEvent.type(screen.getByRole('textbox', { name: 'Serial Number' }), 'GEN-001')
    await userEvent.type(screen.getByRole('textbox', { name: 'Equipment Category' }), 'Standby Power')
    await userEvent.click(screen.getByRole('button', { name: 'Register Asset' }))
    expect(screen.getByRole('table')).toHaveTextContent('Test Generator')
    await userEvent.click(screen.getByRole('button', { name: 'Delete Test Generator' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete Asset' }))
    expect(screen.getByRole('table')).not.toHaveTextContent('Test Generator')
  })

  it('validates lifecycle notes and preserves shared asset status after work order completion', async () => {
    renderFleet('/assets')
    const assetRow = screen.getByRole('row', { name: /Primary Hydraulic Pump Unit 01/ })
    await userEvent.click(within(assetRow).getByRole('button', { name: 'Send to Maint' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Transition & Lock' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a maintenance reason')
    await userEvent.type(screen.getByRole('textbox', { name: 'Maintenance Reason / Diagnostics Ticket Notes' }), 'Inspect seals')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Transition & Lock' }))
    expect(within(screen.getByRole('row', { name: /Primary Hydraulic Pump Unit 01/ })).getByText('Maintenance')).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('row', { name: /Primary Hydraulic Pump Unit 01/ })).getByRole('link', { name: '1 Active WOs' }))
    expect(screen.getByRole('table')).toHaveTextContent('WO-1042')
    expect(screen.getByRole('table')).not.toHaveTextContent('WO-1045')
    await userEvent.click(screen.getByRole('button', { name: 'Complete Order' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Diagnostic Completion Notes' }), 'Replaced seals and verified pressure at 300 Bar.')
    await userEvent.click(screen.getByRole('checkbox', { name: 'I acknowledge the service-state notice' }))
    await userEvent.click(screen.getByRole('button', { name: 'Submit & Complete' }))
    await userEvent.click(screen.getByRole('link', { name: 'Back to Assets' }))
    const updatedRow = screen.getByRole('row', { name: /Primary Hydraulic Pump Unit 01/ })
    expect(within(updatedRow).getByText('Maintenance')).toBeInTheDocument()
    expect(within(updatedRow).getByRole('link', { name: '0 Active WOs' })).toBeInTheDocument()
    await userEvent.click(within(updatedRow).getByRole('button', { name: 'View history for Primary Hydraulic Pump Unit 01' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('Replaced seals and verified pressure at 300 Bar.')
  })

  it('filters work orders by perspective, priority, and unassigned technicians', async () => {
    renderFleet('/work-orders')
    await userEvent.click(screen.getByRole('radio', { name: 'My Work Orders · Tech #4' }))
    expect(screen.getByRole('table')).toHaveTextContent('WO-1042')
    expect(screen.getByRole('table')).not.toHaveTextContent('WO-1045')
    await userEvent.click(screen.getByRole('button', { name: 'Reset Filters' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assigned' }), 'unassigned')
    expect(screen.getByRole('table')).toHaveTextContent('WO-1048')
    expect(screen.getByRole('table')).not.toHaveTextContent('WO-1042')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'Critical')
    expect(screen.getByText('No work orders match your filters.')).toBeInTheDocument()
  })

  it('assigns and starts an open order, then validates completion before saving a record', async () => {
    renderFleet('/work-orders')
    await userEvent.click(screen.getByRole('button', { name: 'Assign Tech' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assigned Technician' }), '4')
    await userEvent.click(screen.getByRole('button', { name: 'Save Assignment' }))
    const row = screen.getByRole('row', { name: /WO-1048/ })
    expect(row).toHaveTextContent('Assigned')
    await userEvent.click(within(row).getByRole('button', { name: 'Start Work' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Start' }))
    await userEvent.click(within(screen.getByRole('row', { name: /WO-1048/ })).getByRole('button', { name: 'Complete Order' }))
    await userEvent.click(screen.getByRole('button', { name: 'Submit & Complete' }))
    expect(screen.getByRole('alert')).toHaveTextContent('20 and 4000')
    await userEvent.type(screen.getByRole('textbox', { name: 'Diagnostic Completion Notes' }), 'Calibrated valves and verified pressure readings.')
    await userEvent.click(screen.getByRole('button', { name: 'Submit & Complete' }))
    expect(screen.getByRole('alert')).toHaveTextContent('acknowledge')
    await userEvent.click(screen.getByRole('checkbox', { name: 'I acknowledge the service-state notice' }))
    await userEvent.click(screen.getByRole('button', { name: 'Submit & Complete' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('row', { name: /WO-1048/ })).toHaveTextContent('Completed')
    await userEvent.click(screen.getByRole('button', { name: 'View record for WO-1048' }))
    expect(screen.getByRole('dialog', { name: 'Maintenance Record' })).toHaveTextContent('Calibrated valves and verified pressure readings.')
  })

  it('opens creation from the dashboard URL and validates the target asset', async () => {
    renderFleet('/work-orders?create=true')
    expect(screen.getByRole('dialog', { name: 'Create Work Order' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Create & Dispatch' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Select an active asset')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Target Asset' }), 'asset-cm4')
    await userEvent.type(screen.getByRole('textbox', { name: 'Title / Malfunction Subject' }), 'Motor inspection')
    await userEvent.type(screen.getByRole('textbox', { name: 'Detailed Fault Description & Safety Instructions' }), 'Inspect motor vibration before restart.')
    const date = screen.getByLabelText('Target Execution Date', { exact: false })
    await userEvent.type(date, '2026-12-10')
    await userEvent.click(screen.getByRole('button', { name: 'Create & Dispatch' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveTextContent('Motor inspection')
    expect(screen.getByRole('row', { name: /Motor inspection/ })).toHaveTextContent('Open')
  })

  it('cancels work only after confirmation and explains unknown linked records', async () => {
    renderFleet('/work-orders?order=WO-unknown')
    expect(screen.getByText(/WO-unknown is not included/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel WO-1045' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm Cancellation' }))
    expect(screen.getByRole('row', { name: /WO-1045/ })).toHaveTextContent('Cancelled')
    expect(screen.queryByRole('button', { name: 'Cancel WO-1045' })).not.toBeInTheDocument()
  })
})
