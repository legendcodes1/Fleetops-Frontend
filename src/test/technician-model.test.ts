import { describe, expect, it } from 'vitest'
import { applyFleetCommand, initialFleetState } from '../features/fleet/fleetPreview'
import { normalizeTechnician, validateTechnician } from '../features/fleet/technicianPreview'
import type { TechnicianInput } from '../features/fleet/technicianPreview'

const input: TechnicianInput = { name: 'New Technician', email: 'new.tech@fleetops.internal', specialization: 'Hydraulic Diagnostics', availability: 0 }

describe('Technician directory model', () => {
  it('validates required fields, length limits, email format, and duplicate emails', () => {
    expect(validateTechnician({ ...input, name: '', email: 'invalid', specialization: '' }, initialFleetState.technicians)).toMatchObject({ name: expect.any(String), email: expect.any(String), specialization: expect.any(String) })
    expect(validateTechnician({ ...input, name: 'x'.repeat(201), specialization: 'x'.repeat(201), email: `${'x'.repeat(254)}@example.com` }, [])).toMatchObject({ name: expect.any(String), email: expect.any(String), specialization: expect.any(String) })
    expect(validateTechnician({ ...input, email: 'D.MILLER@fleetops.internal' }, initialFleetState.technicians).email).toMatch(/already exists/)
    const dave = initialFleetState.technicians[0]
    expect(validateTechnician(dave, initialFleetState.technicians, dave.id)).toEqual({})
    expect(normalizeTechnician({ ...input, name: ' New Technician ', email: ' NEW.TECH@FLEETOPS.INTERNAL ', specialization: ' Diagnostics ' })).toMatchObject({ name: 'New Technician', email: 'new.tech@fleetops.internal', specialization: 'Diagnostics' })
  })

  it('requires the administrator preview role before adding a technician', () => {
    expect(applyFleetCommand(initialFleetState, { type: 'createTechnician', input }).error).toMatch(/Only an administrator/)
    const admin = applyFleetCommand(initialFleetState, { type: 'setPreviewRole', role: 'Administrator' }).state
    const result = applyFleetCommand(admin, { type: 'createTechnician', input })
    expect(result.error).toBeUndefined()
    expect(result.state.technicians).toHaveLength(7)
    expect(result.state.technicians[6]).toMatchObject(input)
    expect(initialFleetState.technicians).toHaveLength(6)
    expect(result.state.technicians[6].guid).toBeTruthy()
  })

  it('checks ETags, preserves stable identity and work orders, and keeps availability manual', () => {
    const technician = initialFleetState.technicians[0]
    const edited = applyFleetCommand(initialFleetState, { type: 'editTechnician', id: technician.id, etag: technician.etag, input: { ...technician, name: 'Dave Miller Lead', availability: 1 } })
    expect(edited.error).toBeUndefined()
    expect(edited.state.technicians[0]).toMatchObject({ id: technician.id, guid: technician.guid, availability: 1, name: 'Dave Miller Lead' })
    expect(edited.state.orders).toBe(initialFleetState.orders)
    expect(edited.state.technicians[0].etag).not.toBe(technician.etag)
    const stale = applyFleetCommand(edited.state, { type: 'editTechnician', id: technician.id, etag: technician.etag, input: technician })
    expect(stale.error).toMatch(/changed while the drawer was open/)
    expect(stale.state).toBe(edited.state)
    const order = initialFleetState.orders[2]
    const assigned = applyFleetCommand(edited.state, { type: 'assignOrder', id: order.id, etag: order.etag, technicianId: technician.id })
    expect(assigned.state.technicians[0].availability).toBe(1)
  })

  it('makes newly registered technicians available to work-order assignment', () => {
    const admin = applyFleetCommand(initialFleetState, { type: 'setPreviewRole', role: 'Administrator' }).state
    const created = applyFleetCommand(admin, { type: 'createTechnician', input }).state
    const order = created.orders[2], technician = created.technicians[6]
    const assigned = applyFleetCommand(created, { type: 'assignOrder', id: order.id, etag: order.etag, technicianId: technician.id })
    expect(assigned.error).toBeUndefined()
    expect(assigned.state.orders[2].technicianId).toBe(technician.id)
    expect(assigned.state.technicians[6].availability).toBe(0)
  })
})
