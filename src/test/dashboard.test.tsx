import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { OverviewPage } from '../features/dashboard/OverviewPage'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', '') }
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(() => { cleanup(); vi.restoreAllMocks() })

function renderDashboard() {
  render(<MemoryRouter><OverviewPage /></MemoryRouter>)
}

describe('Operations dashboard', () => {
  it('renders mockup sections and navigable module links', () => {
    renderDashboard()
    expect(screen.getByRole('heading', { name: 'Operations Overview & Metric Summary' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Urgent and overdue work orders' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Operational summary' })).toHaveTextContent('148')
    expect(screen.getByRole('link', { name: 'New Work Order' })).toHaveAttribute('href', '/work-orders?create=true')
    expect(screen.getByRole('link', { name: 'Assign' })).toHaveAttribute('href', '/work-orders?assign=WO-8850')
    expect(screen.getAllByRole('img')).toHaveLength(4)
  })

  it('confirms the selected asset before changing maintenance counts', async () => {
    renderDashboard()
    await userEvent.click(screen.getAllByRole('button', { name: 'Return to Service' })[0])
    let dialog = screen.getByRole('dialog', { name: 'Return Asset to Service' })
    expect(dialog).toHaveTextContent('AST-400')
    expect(dialog).toHaveTextContent('W/"9a0f44b-prod"')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getAllByRole('button', { name: 'Return to Service' })).toHaveLength(3)
    await userEvent.click(screen.getAllByRole('button', { name: 'Return to Service' })[0])
    dialog = screen.getByRole('dialog', { name: 'Return Asset to Service' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Commit Status Update' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Return to Service' })).toHaveLength(2)
    expect(screen.getByRole('region', { name: 'Operational summary' })).toHaveTextContent('113 Active')
    expect(screen.getByRole('region', { name: 'Operational summary' })).toHaveTextContent('27 Maint')
    expect(screen.getByRole('status')).toHaveTextContent('returned to service in this preview')
  })

  it('starts an assigned work order and completes it without returning equipment to service', async () => {
    renderDashboard()
    await userEvent.click(screen.getByRole('button', { name: 'Manage WO-8839' }))
    let dialog = screen.getByRole('dialog', { name: 'Work Order Action Hub' })
    expect(dialog).toHaveTextContent('Main Conveyor Belt B')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Start Work Order' }))
    await userEvent.click(screen.getByRole('button', { name: 'Manage WO-8839' }))
    dialog = screen.getByRole('dialog', { name: 'Work Order Action Hub' })
    expect(within(dialog).getByRole('button', { name: 'Start Work Order' })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Signoff & Complete' }))
    expect(screen.queryByRole('button', { name: 'Manage WO-8839' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Return to Service' })).toHaveLength(3)
    const summary = screen.getByRole('region', { name: 'Operational summary' })
    expect(summary).toHaveTextContent('311')
    expect(summary).toHaveTextContent('02')
    expect(screen.getByText('Displaying 3 priority records of 41 active tickets')).toBeInTheDocument()
  })

  it('refreshes the sample snapshot and renews the demo timer with honest feedback', async () => {
    vi.spyOn(window, 'setInterval').mockReturnValue(0)
    const user = userEvent.setup()
    renderDashboard()
    await user.click(screen.getByRole('button', { name: 'Refresh Data' }))
    expect(screen.getByRole('status')).toHaveTextContent('no server request was made')
    await user.click(screen.getByRole('button', { name: 'Renew Session' }))
    expect(screen.getByText('15m 00s remaining')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Authentication is not connected')
  })
})
