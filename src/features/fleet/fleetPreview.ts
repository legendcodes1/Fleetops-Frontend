import type { AssetStatus, WorkOrderPriority, WorkOrderStatus } from '../../types/domain'
import { initialTechnicians, normalizeTechnician, validateTechnician } from './technicianPreview'
import type { PreviewTechnician, TechnicianInput } from './technicianPreview'

export const assetClasses = ['Hydraulics', 'Power & Drive', 'Turbine Systems', 'Slurry Compressors', 'Other'] as const
export type AssetClass = typeof assetClasses[number]
export type AssetInput = { name: string; serialNumber: string; category: string; assetClass: AssetClass }
export type PreviewAsset = AssetInput & {
  id: string; status: AssetStatus; createdAt: string; updatedAt: string; etag: string
  history: { id: string; date: string; text: string }[]
}
export type OrderInput = { assetId: string; title: string; description: string; priority: WorkOrderPriority; dueDate: string }
export type PreviewOrder = OrderInput & {
  id: string; status: WorkOrderStatus; technicianId: string; etag: string; createdAt: string
  completedAt?: string; completionNotes?: string; overdue?: boolean
}
export type PreviewRole = 'Supervisor' | 'Administrator'
export type FleetState = { assets: PreviewAsset[]; orders: PreviewOrder[]; technicians: PreviewTechnician[]; previewRole: PreviewRole }
export const completionChecks = [
  { id: 'pressure', label: 'Static seal pressure test passed at 300 Bar', required: true },
  { id: 'filtration', label: 'Oil contaminant filtration verified clean', required: true },
]
export const orderStatuses: WorkOrderStatus[] = ['Open', 'Assigned', 'InProgress', 'Completed', 'Cancelled']
export const priorities: WorkOrderPriority[] = ['Critical', 'High', 'Medium', 'Low']

export const initialFleetState: FleetState = {
  technicians: initialTechnicians,
  previewRole: 'Supervisor',
  assets: [
    { id: 'b45f18ea-812e-4b9d-a192-f048d08c2a91', name: 'Primary Hydraulic Pump Unit 01', serialNumber: 'SN-HYD-8821-X', category: 'High-Pressure Actuators', assetClass: 'Hydraulics', status: 'Operational', createdAt: '2024-01-14T08:32:00Z', updatedAt: '2024-10-24T12:10:00Z', etag: '"0x00000000004A812E"', history: [] },
    { id: 'asset-cm4', name: 'Conveyor Drive Motor CM-4', serialNumber: 'SN-MOT-4412-B', category: 'Induction Motors 480V', assetClass: 'Power & Drive', status: 'Maintenance', createdAt: '2023-11-04T14:19:00Z', updatedAt: '2024-10-24T13:56:00Z', etag: '"0x00000000004A81F0"', history: [] },
    { id: 'asset-k2', name: 'Centrifugal Slurry Compressor K-2', serialNumber: 'SN-CMP-1102-K', category: 'Heavy Pneumatics (Decommissioned)', assetClass: 'Slurry Compressors', status: 'Retired', createdAt: '2022-08-10T11:00:00Z', updatedAt: '2024-06-24T14:10:00Z', etag: '"0x00000000003F99A1"', history: [] },
    { id: 'asset-tf08', name: 'Main Exhaust Fan Turbine TF-08', serialNumber: 'SN-TRB-7741-C', category: 'HVAC Forced Extraction', assetClass: 'Turbine Systems', status: 'Operational', createdAt: '2024-02-01T09:15:00Z', updatedAt: '2024-10-23T14:10:00Z', etag: '"0x00000000004B1002"', history: [] },
  ],
  orders: [
    { id: 'WO-1042', assetId: 'b45f18ea-812e-4b9d-a192-f048d08c2a91', title: 'Emergency Hydraulic Seal Replacement', description: 'High fluid loss observed on auxiliary cylinder manifold.', priority: 'Critical', status: 'InProgress', technicianId: '4', dueDate: '2024-10-24', createdAt: '2024-10-24T08:00:00Z', overdue: true, etag: '"0x00000000004C991B"' },
    { id: 'WO-1045', assetId: 'asset-cm4', title: 'Conveyor Motor Bearing Greasing & Vibration Check', description: 'Baseline harmonic anomaly flagged by telemetry sensor CMS-3.', priority: 'High', status: 'Assigned', technicianId: '2', dueDate: '2024-10-26', createdAt: '2024-10-23T08:00:00Z', etag: '"0x00000000004C991C"' },
    { id: 'WO-1048', assetId: 'asset-tf08', title: 'Quarterly Valve Calibration & Pressure Test', description: 'Scheduled PM cycle. Involves helium leak verification.', priority: 'Medium', status: 'Open', technicianId: '', dueDate: '2024-10-28', createdAt: '2024-10-22T08:00:00Z', etag: '"0x00000000004C991D"' },
    { id: 'WO-1029', assetId: 'asset-k2', title: 'High Pressure Hose Flange Replacement', description: 'Completed equipment maintenance.', priority: 'High', status: 'Completed', technicianId: '1', dueDate: '2024-10-22', createdAt: '2024-10-21T08:00:00Z', completedAt: '2024-10-22T14:10:00Z', completionNotes: 'Replaced seals with Viton grade specs. Tested at 250 PSI.', etag: '"0x00000000004C9900"' },
  ],
}

export type FleetCommand =
  | { type: 'setPreviewRole'; role: PreviewRole }
  | { type: 'createTechnician'; input: TechnicianInput }
  | { type: 'editTechnician'; id: string; etag: string; input: TechnicianInput }
  | { type: 'createAsset'; input: AssetInput }
  | { type: 'editAsset'; id: string; etag: string; input: AssetInput }
  | { type: 'transitionAsset'; id: string; etag: string; status: AssetStatus; reason: string }
  | { type: 'deleteAsset'; id: string; etag: string }
  | { type: 'createOrder'; input: OrderInput }
  | { type: 'assignOrder'; id: string; etag: string; technicianId: string }
  | { type: 'startOrder'; id: string; etag: string }
  | { type: 'cancelOrder'; id: string; etag: string }
  | { type: 'completeOrder'; id: string; etag: string; notes: string; checkedIds: string[]; acknowledged: boolean }

export const isActiveOrder = (order: PreviewOrder) => !['Completed', 'Cancelled'].includes(order.status)
const nextEtag = () => `W/"preview-${crypto.randomUUID()}"`

export function applyFleetCommand(state: FleetState, command: FleetCommand): { state: FleetState; error?: string } {
  const fail = (error: string) => ({ state, error })
  const now = new Date().toISOString()
  if (command.type === 'setPreviewRole') {
    if (!['Supervisor', 'Administrator'].includes(command.role)) return fail('Select a valid preview role.')
    return { state: { ...state, previewRole: command.role } }
  }
  if (command.type === 'createTechnician' || command.type === 'editTechnician') {
    if (command.type === 'createTechnician' && state.previewRole !== 'Administrator') return fail('Only an administrator can add technicians in this preview.')
    const input = normalizeTechnician(command.input)
    const errors = validateTechnician(input, state.technicians, command.type === 'editTechnician' ? command.id : undefined)
    if (Object.keys(errors).length) return fail(Object.values(errors)[0]!)
    if (command.type === 'createTechnician') {
      const id = String(Math.max(0, ...state.technicians.map(technician => Number(technician.id)).filter(Number.isFinite)) + 1)
      return { state: { ...state, technicians: [...state.technicians, { ...input, id, guid: crypto.randomUUID(), etag: nextEtag() }] } }
    }
    const current = state.technicians.find(technician => technician.id === command.id)
    if (!current) return fail('Technician not found.')
    if (current.etag !== command.etag) return fail('This technician changed while the drawer was open. Close it and reopen the latest record.')
    return { state: { ...state, technicians: state.technicians.map(technician => technician.id === current.id ? { ...technician, ...input, etag: nextEtag() } : technician) } }
  }
  if (command.type === 'createAsset' || command.type === 'editAsset') {
    const input = { ...command.input, name: command.input.name.trim(), serialNumber: command.input.serialNumber.trim(), category: command.input.category.trim() }
    if (!input.name || !input.serialNumber || !input.category) return fail('Enter an equipment name, serial number, and category.')
    if (state.assets.some(asset => asset.serialNumber.toLowerCase() === input.serialNumber.toLowerCase() && (command.type === 'createAsset' || asset.id !== command.id))) return fail('An asset with this serial number already exists.')
    if (command.type === 'createAsset') {
      const asset: PreviewAsset = { ...input, id: crypto.randomUUID(), status: 'Operational', createdAt: now, updatedAt: now, etag: nextEtag(), history: [{ id: crypto.randomUUID(), date: now, text: 'Asset registered.' }] }
      return { state: { ...state, assets: [asset, ...state.assets] } }
    }
    const target = state.assets.find(asset => asset.id === command.id)
    if (!target) return fail('Asset not found.')
    if (target.etag !== command.etag) return fail('This asset changed while the dialog was open. Close it and reopen the latest record.')
    if (target.status === 'Retired') return fail('Retired assets cannot be edited.')
    return { state: { ...state, assets: state.assets.map(asset => asset.id === target.id ? { ...asset, ...input, updatedAt: now, etag: nextEtag(), history: [...asset.history, { id: crypto.randomUUID(), date: now, text: 'Equipment specification updated.' }] } : asset) } }
  }
  if (command.type === 'transitionAsset' || command.type === 'deleteAsset') {
    const asset = state.assets.find(item => item.id === command.id)
    if (!asset) return fail('Asset not found.')
    if (asset.etag !== command.etag) return fail('This asset changed while the dialog was open. Reopen the latest record before continuing.')
    const linked = state.orders.filter(order => order.assetId === asset.id)
    if (command.type === 'deleteAsset') {
      if (linked.length) return fail('Assets with linked work orders must be retained. Retire the equipment instead.')
      return { state: { ...state, assets: state.assets.filter(item => item.id !== asset.id) } }
    }
    if (asset.status === 'Retired' || asset.status === command.status || (command.status === 'Operational' && asset.status !== 'Maintenance')) return fail('This lifecycle transition is not available.')
    if (command.status === 'Retired' && linked.some(isActiveOrder)) return fail('Resolve active work orders before retiring this asset.')
    if (command.status === 'Maintenance' && !command.reason.trim()) return fail('Enter a maintenance reason.')
    return { state: { ...state, assets: state.assets.map(item => item.id === asset.id ? { ...item, status: command.status, updatedAt: now, etag: nextEtag(), history: [...item.history, { id: crypto.randomUUID(), date: now, text: `${asset.status} → ${command.status}${command.reason.trim() ? `: ${command.reason.trim()}` : ''}` }] } : item) } }
  }
  if (command.type === 'createOrder') {
    const input = { ...command.input, title: command.input.title.trim(), description: command.input.description.trim() }
    const asset = state.assets.find(item => item.id === input.assetId)
    if (!asset || asset.status === 'Retired') return fail('Select an active asset from the registry.')
    if (!input.title || !input.description || !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) || !Number.isFinite(Date.parse(input.dueDate)) || new Date(input.dueDate).toISOString().slice(0, 10) !== input.dueDate) return fail('Enter a title, fault description, and valid execution date.')
    const nextNumber = Math.max(1048, ...state.orders.map(order => Number(order.id.replace('WO-', ''))).filter(Number.isFinite)) + 1
    const order: PreviewOrder = { ...input, id: `WO-${nextNumber}`, status: 'Open', technicianId: '', createdAt: now, etag: nextEtag() }
    return { state: { ...state, orders: [order, ...state.orders] } }
  }
  const order = state.orders.find(item => item.id === command.id)
  if (!order) return fail('Work order not found.')
  if (order.etag !== command.etag) return fail('This work order changed while the dialog was open. Reopen the latest record.')
  let updated: PreviewOrder
  if (command.type === 'assignOrder') {
    if (!['Open', 'Assigned'].includes(order.status)) return fail('Only open or assigned work orders can be assigned.')
    if (!state.technicians.some(technician => technician.id === command.technicianId)) return fail('Select a technician.')
    updated = { ...order, status: 'Assigned', technicianId: command.technicianId }
  } else if (command.type === 'startOrder') {
    if (order.status !== 'Assigned' || !order.technicianId) return fail('Assign a technician before starting this work order.')
    updated = { ...order, status: 'InProgress' }
  } else if (command.type === 'cancelOrder') {
    if (!['Open', 'Assigned'].includes(order.status)) return fail('Only open or assigned work orders can be cancelled.')
    updated = { ...order, status: 'Cancelled', overdue: false }
  } else {
    if (order.status !== 'InProgress') return fail('Only work orders in progress can be completed.')
    if (command.notes.trim().length < 20 || command.notes.length > 4000) return fail('Enter completion notes between 20 and 4000 characters.')
    if (!command.acknowledged || !completionChecks.every(check => command.checkedIds.includes(check.id))) return fail('Complete the verification checklist and acknowledge the service-state notice.')
    updated = { ...order, status: 'Completed', completionNotes: command.notes.trim(), completedAt: now, overdue: false }
  }
  return { state: { ...state, orders: state.orders.map(item => item.id === order.id ? { ...updated, etag: nextEtag() } : item) } }
}

export function inventoryCsv(assets: readonly PreviewAsset[]) {
  const escape = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`
  return [['Asset ID', 'Equipment', 'Serial Number', 'Category', 'Status', 'Created At'], ...assets.map(asset => [asset.id, asset.name, asset.serialNumber, asset.category, asset.status, asset.createdAt])].map(row => row.map(escape).join(',')).join('\r\n')
}
