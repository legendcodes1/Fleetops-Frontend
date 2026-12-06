export type AssetStatus = 'Operational' | 'Maintenance' | 'Retired'

export type Asset = {
  id: string
  name: string
  serialNumber: string
  status: AssetStatus
  createdAt: string
  updatedAt: string
  rowVersion?: string
}

export type PaginatedResponse<T> = {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export type Technician = {
  id: string
  name: string
  email: string
  specialization: string
  availability: string
  rowVersion?: string
}

export type WorkOrderStatus =
  | 'Open'
  | 'Assigned'
  | 'InProgress'
  | 'Completed'
  | 'Cancelled'

export type WorkOrderPriority = 'Low' | 'Medium' | 'High' | 'Critical'

export type WorkOrder = {
  id: string
  assetId: string
  assignedTechnicianId: string | null
  title: string
  description: string
  priority: WorkOrderPriority
  status: WorkOrderStatus
  createdAt: string
  dueDate: string | null
  completedAt: string | null
  rowVersion?: string
}

export type MaintenanceRecord = {
  id: string
  workOrderId: string
  notes: string
  completedAt: string
}
