export type DashboardWorkOrder = {
  id: string
  asset: string
  tag: string
  priority: 'critical' | 'high'
  sla: string
  overdue: boolean
  technician: string | null
  status: 'Open' | 'Assigned' | 'InProgress'
  etag: string
}

export const initialWorkOrders: DashboardWorkOrder[] = [
  { id: 'WO-8841', asset: 'Hydraulic Drive #3', tag: 'HYD-DRV-003', priority: 'critical', sla: '-02h 45m (BREACH)', overdue: true, technician: 'D. Miller', status: 'InProgress', etag: 'W/"4409-LIVE-2024"' },
  { id: 'WO-8839', asset: 'Main Conveyor Belt B', tag: 'CNV-BLT-002', priority: 'critical', sla: '-01h 10m (BREACH)', overdue: true, technician: 'S. Kowalski', status: 'Assigned', etag: 'W/"4410-LIVE-2024"' },
  { id: 'WO-8850', asset: 'Centrifugal Pump C-09', tag: 'PMP-CNT-009', priority: 'high', sla: 'In 35 mins', overdue: false, technician: null, status: 'Open', etag: 'W/"4411-LIVE-2024"' },
  { id: 'WO-8847', asset: 'Exhaust Blower Fan 4', tag: 'BLW-EXH-004', priority: 'high', sla: 'In 2h 15m', overdue: false, technician: 'A. Lopez', status: 'InProgress', etag: 'W/"4412-LIVE-2024"' },
]

export type MaintenanceAsset = {
  id: string
  name: string
  assetTag: string
  location: string
  status: string
  workOrderId: string
  etag: string
}

export const initialMaintenanceAssets: MaintenanceAsset[] = [
  { id: 'AST-400', name: 'Hydraulic Pressure Unit H-400', assetTag: 'HYD-PRS-400', location: 'BAY 04-B', status: 'In Overhaul', workOrderId: 'WO-8841', etag: 'W/"9a0f44b-prod"' },
  { id: 'AST-012', name: 'Conveyor Drive Motor CM-12', assetTag: 'MOT-DRV-012', location: 'LOGISTICS TUNNEL', status: 'Bearing Repl.', workOrderId: 'WO-8839', etag: 'W/"7c11a09-prod"' },
  { id: 'AST-009', name: 'Centrifugal Chiller Pump CP-09', assetTag: 'CHL-PMP-009', location: 'PLANT NORTH BASE', status: 'Seal Inspection', workOrderId: 'WO-8850', etag: 'W/"3f88d21-prod"' },
]

export const workloadTrend = [32, 38, 30, 50, 45, 60, 48, 62]
