import { describe, expect, it } from 'vitest'
import { applyFleetCommand, initialFleetState, inventoryCsv } from '../features/fleet/fleetPreview'
import type { AssetInput, FleetState } from '../features/fleet/fleetPreview'

const input: AssetInput = { name: 'Test Pump', serialNumber: 'TEST-001', category: 'Test equipment', assetClass: 'Hydraulics' }

describe('Shared fleet preview workflows', () => {
  it('creates assets and rejects duplicate serial numbers without mutating sample data', () => {
    const result = applyFleetCommand(initialFleetState, { type: 'createAsset', input })
    expect(result.error).toBeUndefined()
    expect(result.state.assets).toHaveLength(5)
    expect(initialFleetState.assets).toHaveLength(4)
    expect(applyFleetCommand(result.state, { type: 'createAsset', input: { ...input, serialNumber: 'test-001' } }).error).toMatch(/already exists/)
  })

  it('checks asset versions before applying lifecycle changes', () => {
    const asset = initialFleetState.assets[0]
    const edited = applyFleetCommand(initialFleetState, { type: 'editAsset', id: asset.id, etag: asset.etag, input: { ...asset, name: 'Updated Pump' } })
    const stale = applyFleetCommand(edited.state, { type: 'transitionAsset', id: asset.id, etag: asset.etag, status: 'Maintenance', reason: 'Inspection' })
    expect(stale.error).toMatch(/changed while the dialog was open/)
    expect(stale.state).toBe(edited.state)
    expect(stale.state.assets[0].status).toBe('Operational')
  })

  it('protects retired assets and retains assets with linked work orders', () => {
    const retired = initialFleetState.assets[2], active = initialFleetState.assets[0]
    expect(applyFleetCommand(initialFleetState, { type: 'editAsset', id: retired.id, etag: retired.etag, input: retired }).error).toMatch(/Retired/)
    expect(applyFleetCommand(initialFleetState, { type: 'createOrder', input: { assetId: retired.id, title: 'Test', description: 'Test description', dueDate: '2026-12-10', priority: 'Low' } }).error).toMatch(/active asset/)
    expect(applyFleetCommand(initialFleetState, { type: 'transitionAsset', id: active.id, etag: active.etag, status: 'Retired', reason: '' }).error).toMatch(/Resolve active work orders/)
    expect(applyFleetCommand(initialFleetState, { type: 'deleteAsset', id: retired.id, etag: retired.etag }).error).toMatch(/linked work orders/)
  })

  it('enforces assignment before start and terminal work order states', () => {
    let state = initialFleetState
    const open = state.orders[2]
    expect(applyFleetCommand(state, { type: 'startOrder', id: open.id, etag: open.etag }).error).toMatch(/Assign a technician/)
    state = applyFleetCommand(state, { type: 'assignOrder', id: open.id, etag: open.etag, technicianId: '4' }).state
    const assigned = state.orders[2]
    expect(assigned.status).toBe('Assigned')
    expect(applyFleetCommand(state, { type: 'startOrder', id: open.id, etag: open.etag }).error).toMatch(/changed while the dialog was open/)
    state = applyFleetCommand(state, { type: 'startOrder', id: assigned.id, etag: assigned.etag }).state
    expect(state.orders[2].status).toBe('InProgress')
    expect(applyFleetCommand(state, { type: 'cancelOrder', id: open.id, etag: state.orders[2].etag }).error).toMatch(/Only open or assigned/)
  })

  it('requires diagnostic notes, checklist verification, and acknowledgement before completion', () => {
    const order = initialFleetState.orders[0]
    const base = { type: 'completeOrder' as const, id: order.id, etag: order.etag, notes: 'short', checkedIds: ['pressure', 'filtration'], acknowledged: true }
    expect(applyFleetCommand(initialFleetState, base).error).toMatch(/20 and 4000/)
    expect(applyFleetCommand(initialFleetState, { ...base, notes: 'Pressure verified and seals replaced.', acknowledged: false }).error).toMatch(/acknowledge/)
    expect(applyFleetCommand(initialFleetState, { ...base, notes: 'Pressure verified and seals replaced.', checkedIds: [] }).error).toMatch(/verification checklist/)
  })

  it('creates a maintenance record without returning the asset to service', () => {
    const asset = initialFleetState.assets[0], order = initialFleetState.orders[0]
    let state: FleetState = applyFleetCommand(initialFleetState, { type: 'transitionAsset', id: asset.id, etag: asset.etag, status: 'Maintenance', reason: 'Inspect hydraulic seals' }).state
    state = applyFleetCommand(state, { type: 'completeOrder', id: order.id, etag: order.etag, notes: 'Replaced hydraulic seals and passed pressure test.', checkedIds: ['pressure', 'filtration'], acknowledged: true }).state
    expect(state.orders[0].status).toBe('Completed')
    expect(state.orders[0].completionNotes).toContain('passed pressure test')
    expect(state.assets[0].status).toBe('Maintenance')
    expect(state.assets[0].history).toHaveLength(1)
    expect(initialFleetState.orders[0].status).toBe('InProgress')
    expect(applyFleetCommand(state, { type: 'startOrder', id: order.id, etag: state.orders[0].etag }).error).toMatch(/Assign a technician/)
  })

  it('exports quoted CSV values and neutralizes spreadsheet formula fields', () => {
    const csv = inventoryCsv([{ ...initialFleetState.assets[0], name: '=SUM(1,2)', category: 'Equipment "A", B' }])
    expect(csv).toContain('"\'=SUM(1,2)"')
    expect(csv).toContain('"Equipment ""A"", B"')
    expect(csv.split('\r\n')).toHaveLength(2)
  })
})
