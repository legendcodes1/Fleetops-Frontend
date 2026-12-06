import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle, ClipboardList, Eye, Plus, X } from 'lucide-react'
import { Button, Card, ConfirmationDialog, DataTable, EntitySummaryCell, FilterSelect, IconButton, IdentifierTag, MetricStrip, NoticeBanner, PageHeader, Pagination, PriorityBadge, RowActions, SearchInput, SegmentedControl, StatusBadge, Toast, UserIdentity, WorkflowStepper } from '../../components/ui'
import type { TableColumn, Tone } from '../../components/ui'
import type { WorkOrderPriority, WorkOrderStatus } from '../../types/domain'
import { useFleetPreview } from '../fleet/useFleetPreview'
import { assetClasses, orderStatuses, priorities } from '../fleet/fleetPreview'
import { technicianOptions } from '../fleet/technicianPreview'
import type { FleetCommand, PreviewOrder } from '../fleet/fleetPreview'
import { usePreviewFeedback } from '../fleet/usePreviewFeedback'
import { AssignTechnicianDialog, CompleteWorkOrderDrawer, CreateWorkOrderDialog, WorkOrderRecordDrawer } from './WorkOrderDialogs'

type OrderOverlay = { kind: 'create' } | { kind: 'assign' | 'complete' | 'record' | 'start' | 'cancel'; order: PreviewOrder }
const statusTones: Record<WorkOrderStatus, Tone> = { Open: 'info', Assigned: 'neutral', InProgress: 'warning', Completed: 'success', Cancelled: 'neutral' }

export function WorkOrdersPage() {
  const { state, execute } = useFleetPreview()
  const fleetTechnicians = technicianOptions(state.technicians)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [technician, setTechnician] = useState('all')
  const [assetClass, setAssetClass] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [overlay, setOverlay] = useState<OrderOverlay | null>(() => {
    if (params.get('create') === 'true') return { kind: 'create' }
    const order = state.orders.find(item => item.id === (params.get('assign') ?? params.get('order')))
    if (!order) return null
    return { kind: params.has('assign') && ['Open', 'Assigned'].includes(order.status) ? 'assign' : 'record', order }
  })
  const { feedback, notify, dismiss } = usePreviewFeedback()
  const targetAsset = state.assets.find(asset => asset.id === params.get('asset'))
  const requestedOrder = params.get('assign') ?? params.get('order')
  const unknownRequest = requestedOrder && !state.orders.some(order => order.id === requestedOrder)
  const filtered = state.orders.filter(order => {
    const asset = state.assets.find(item => item.id === order.assetId)
    return (view === 'all' || order.technicianId === '4') && (status === 'all' || order.status === status)
      && (priority === 'all' || order.priority === priority)
      && (technician === 'all' || (technician === 'unassigned' ? !order.technicianId : order.technicianId === technician))
      && (assetClass === 'all' || asset?.assetClass === assetClass)
      && (!params.get('asset') || order.assetId === params.get('asset'))
      && `${order.id} ${order.title} ${order.description} ${asset?.name ?? ''} ${asset?.serialNumber ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())
  })
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function closeOverlay() {
    setOverlay(null)
    if (params.has('create') || params.has('assign') || params.has('order')) {
      const next = new URLSearchParams(params); next.delete('create'); next.delete('assign'); next.delete('order'); setParams(next, { replace: true })
    }
  }
  function commit(command: FleetCommand, message: string) {
    const error = execute(command)
    if (!error) { closeOverlay(); notify(`${message} in this preview.`) }
    return error
  }
  const resetFilters = () => { setQuery(''); setView('all'); setStatus('all'); setPriority('all'); setTechnician('all'); setAssetClass('all'); setPage(1); setParams({}, { replace: true }) }
  const columns: TableColumn<PreviewOrder>[] = [
    { id: 'title', header: 'Order ID / Title', render: order => <div className="space-y-2"><IdentifierTag>{order.id}</IdentifierTag><EntitySummaryCell title={order.title} subtitle={order.completionNotes ? `Tech Record: ${order.completionNotes}` : order.description} /></div> },
    { id: 'asset', header: 'Target Asset', render: order => { const asset = state.assets.find(item => item.id === order.assetId); return <EntitySummaryCell title={asset?.name ?? order.assetId} subtitle={asset?.serialNumber} /> } },
    { id: 'priority', header: 'Priority', render: order => <PriorityBadge priority={order.priority.toLowerCase() as Lowercase<WorkOrderPriority>} /> },
    { id: 'status', header: 'Status Stage', render: order => <StatusBadge tone={statusTones[order.status]}>{orderStatuses.indexOf(order.status)}: {order.status}</StatusBadge> },
    { id: 'technician', header: 'Assignee / Tech', render: order => { const tech = fleetTechnicians.find(item => item.value === order.technicianId); return tech ? <UserIdentity name={tech.name} subtitle={`Tech #${tech.value}`} /> : <span className="italic text-muted">Unassigned</span> } },
    { id: 'schedule', header: 'Schedule', render: order => <div className={order.overdue && !['Completed', 'Cancelled'].includes(order.status) ? 'text-error' : 'text-muted'}><span className="fo-numeric">{order.dueDate}</span>{order.overdue && order.status === 'InProgress' && <div className="text-body-sm">SLA Exceeded · Sample</div>}{order.completedAt && <div className="text-body-sm">Completed {order.completedAt.slice(0, 10)}</div>}</div> },
    { id: 'actions', header: 'Actions', render: order => <RowActions label={`Actions for ${order.id}`}>
      {order.status === 'Open' && <Button onClick={() => setOverlay({ kind: 'assign', order })}>Assign Tech</Button>}
      {order.status === 'Assigned' && <><Button onClick={() => setOverlay({ kind: 'start', order })}>Start Work</Button><Button variant="ghost" onClick={() => setOverlay({ kind: 'assign', order })}>Reassign</Button></>}
      {order.status === 'InProgress' && <Button onClick={() => setOverlay({ kind: 'complete', order })}><CheckCircle size={14} />Complete Order</Button>}
      {['Open', 'Assigned'].includes(order.status) && <IconButton label={`Cancel ${order.id}`} onClick={() => setOverlay({ kind: 'cancel', order })}><X size={16} /></IconButton>}
      <IconButton label={`${order.status === 'Completed' ? 'View record' : 'View details'} for ${order.id}`} onClick={() => setOverlay({ kind: 'record', order })}><Eye size={16} /></IconButton>
    </RowActions> },
  ]
  return (
    <div className="fleet-operations space-y-space-lg">
      <PageHeader title="Maintenance Work Orders" eyebrow="FMS-ORD-ENGINE · Lifecycle Management" metadata={<StatusBadge tone="info" dot={false}>{state.orders.length} sample orders · Shared local preview</StatusBadge>}
        actions={<><SegmentedControl label="Work order perspective" value={view} onValueChange={value => { setView(value); setPage(1) }} options={[{ value: 'all', label: 'All Work Orders' }, { value: 'mine', label: 'My Work Orders · Tech #4' }]} /><Button onClick={() => setOverlay({ kind: 'create' })}><Plus size={16} />Create Work Order</Button></>}
      />
      <WorkflowStepper label="Work order lifecycle" startIndex={0} steps={['Open', 'Assigned', 'InProgress', 'Completed'].map(value => ({ id: value, label: value }))} currentId={overlay && overlay.kind !== 'create' ? overlay.order.status : 'InProgress'} />
      <Card className="fleet-filter-bar"><SearchInput label="Search work orders" value={query} onValueChange={value => { setQuery(value); setPage(1) }} placeholder="Search orders, serials, diagnostic notes…" />
        <FilterSelect label="Status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }} options={[{ value: 'all', label: 'All States' }, ...orderStatuses.map(value => ({ value, label: value }))]} />
        <FilterSelect label="Priority" value={priority} onChange={event => { setPriority(event.target.value); setPage(1) }} options={[{ value: 'all', label: 'All Priorities' }, ...priorities.map(value => ({ value, label: value }))]} />
        <FilterSelect label="Assigned" value={technician} onChange={event => { setTechnician(event.target.value); setPage(1) }} options={[{ value: 'all', label: 'Everyone' }, ...fleetTechnicians, { value: 'unassigned', label: 'Unassigned Only' }]} />
        <FilterSelect label="Asset Class" value={assetClass} onChange={event => { setAssetClass(event.target.value); setPage(1) }} options={[{ value: 'all', label: 'All Subsystems' }, ...assetClasses.map(value => ({ value, label: value }))]} />
        <Button variant="ghost" onClick={resetFilters}>Reset Filters</Button>
      </Card>
      {targetAsset && <div className="fo-actions"><StatusBadge tone="info" dot={false}>Asset: {targetAsset.name}</StatusBadge><Button variant="ghost" onClick={() => { const next = new URLSearchParams(params); next.delete('asset'); setParams(next, { replace: true }); setPage(1) }}>Clear Asset Filter</Button><Link className="text-secondary hover:underline" to="/assets">Back to Assets</Link></div>}
      {unknownRequest && <NoticeBanner tone="info">{requestedOrder} is not included in this mockup's sample dataset. Select one of the loaded work orders below.</NoticeBanner>}
      <section aria-label="Work order summary"><MetricStrip items={[
        { id: 'critical', label: 'Active Critical', value: state.orders.filter(order => order.priority === 'Critical' && !['Completed', 'Cancelled'].includes(order.status)).length, detail: 'Requires attention' },
        { id: 'progress', label: 'In-Field Progress', value: state.orders.filter(order => order.status === 'InProgress').length, detail: 'Active execution' },
        { id: 'queue', label: 'Queued / Unassigned', value: state.orders.filter(order => order.status === 'Open').length, detail: 'Ready for dispatch' },
        { id: 'closed', label: 'Completed', value: state.orders.filter(order => order.status === 'Completed').length, detail: 'Maintenance records' },
      ]} /></section>
      <Card className="fleet-table-card work-orders-table"><DataTable label="Maintenance work orders" columns={columns} rows={visible} getRowId={order => order.id} emptyMessage="No work orders match your filters." /><Pagination label="Work order pages" page={currentPage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[2, 20, 50, 100]} /></Card>
      <NoticeBanner icon={<ClipboardList size={20} />} tone="info">Sample dates and records from the design. Changes stay in this browser session until reload. Completing work creates a maintenance record without returning the asset to service.</NoticeBanner>
      {overlay?.kind === 'create' && <CreateWorkOrderDialog assets={state.assets} initialAssetId={targetAsset?.id} onClose={closeOverlay} onCreate={input => { const error = commit({ type: 'createOrder', input }, 'Work order created'); if (!error) resetFilters(); return error }} />}
      {overlay?.kind === 'assign' && <AssignTechnicianDialog order={overlay.order} onClose={closeOverlay} onAssign={technicianId => commit({ type: 'assignOrder', id: overlay.order.id, etag: overlay.order.etag, technicianId }, 'Technician assigned')} />}
      {overlay?.kind === 'complete' && <CompleteWorkOrderDrawer order={overlay.order} asset={state.assets.find(asset => asset.id === overlay.order.assetId)} onClose={closeOverlay} onComplete={(notes, checkedIds, acknowledged) => commit({ type: 'completeOrder', id: overlay.order.id, etag: overlay.order.etag, notes, checkedIds, acknowledged }, 'Work order completed; asset service state is unchanged')} />}
      {overlay?.kind === 'record' && <WorkOrderRecordDrawer order={overlay.order} asset={state.assets.find(asset => asset.id === overlay.order.assetId)} onClose={closeOverlay} />}
      <ConfirmationDialog open={overlay?.kind === 'start' || overlay?.kind === 'cancel'} title={overlay?.kind === 'cancel' ? 'Cancel Work Order' : 'Start Work Order'} destructive={overlay?.kind === 'cancel'} confirmLabel={overlay?.kind === 'cancel' ? 'Confirm Cancellation' : 'Confirm Start'} onClose={closeOverlay} onConfirm={() => { if (!overlay || !['start', 'cancel'].includes(overlay.kind) || overlay.kind === 'create') return; const error = commit({ type: overlay.kind === 'start' ? 'startOrder' : 'cancelOrder', id: overlay.order.id, etag: overlay.order.etag }, overlay.kind === 'start' ? 'Work order started' : 'Work order cancelled'); if (error) notify(error, 'danger') }}>
        {overlay && (overlay.kind === 'start' || overlay.kind === 'cancel') && <div className="space-y-3"><IdentifierTag>{overlay.order.id}</IdentifierTag><p>{overlay.order.title}</p><IdentifierTag>If-Match: {overlay.order.etag}</IdentifierTag></div>}
      </ConfirmationDialog>
      <Toast open={!!feedback.message} title="Work order preview updated" tone={feedback.tone} onDismiss={dismiss}>{feedback.message}</Toast>
    </div>
  )
}
