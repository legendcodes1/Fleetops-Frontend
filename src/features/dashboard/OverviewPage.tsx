import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, ClipboardList, Factory, Gauge, Gavel, HardHat, RefreshCw, ShieldCheck, Timer, TriangleAlert, Wrench } from 'lucide-react'
import {
  Button, CameraPreviewCard, Card, ConfirmationDialog, DataTable, DetailList,
  EntitySummaryCell, IdentifierTag, MaintenanceQueueCard, MetricCard, Modal,
  NoticeBanner, PageHeader, PanelHeader, PriorityBadge, RowActions,
  SparklineMetric, StatusBadge, Toast, UserIdentity,
} from '../../components/ui'
import type { TableColumn } from '../../components/ui'
import { dashboardCameras } from './dashboardCameras'
import { initialMaintenanceAssets, initialWorkOrders, workloadTrend } from './dashboardData'
import type { DashboardWorkOrder, MaintenanceAsset } from './dashboardData'

export function OverviewPage() {
  const [orders, setOrders] = useState(initialWorkOrders)
  const [assets, setAssets] = useState(initialMaintenanceAssets)
  const [selectedOrder, setSelectedOrder] = useState<DashboardWorkOrder | null>(null)
  const [selectedAsset, setSelectedAsset] = useState<MaintenanceAsset | null>(null)
  const [snapshot, setSnapshot] = useState('14:32:08')
  const [sessionSeconds, setSessionSeconds] = useState(14 * 60 + 12)
  const [notification, setNotification] = useState('')
  const completedCount = initialWorkOrders.length - orders.length
  const returnedCount = initialMaintenanceAssets.length - assets.length
  const assignedCount = 16 + orders.filter(order => order.status === 'Assigned').length - initialWorkOrders.filter(order => order.status === 'Assigned').length
  const inProgressCount = 12 + orders.filter(order => order.status === 'InProgress').length - initialWorkOrders.filter(order => order.status === 'InProgress').length
  const criticalCompleted = initialWorkOrders.filter(order => order.priority === 'critical' && !orders.some(current => current.id === order.id)).length

  useEffect(() => {
    const interval = window.setInterval(() => setSessionSeconds(seconds => Math.max(0, seconds - 1)), 1000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!notification) return
    const timeout = window.setTimeout(() => setNotification(''), 5000)
    return () => window.clearTimeout(timeout)
  }, [notification])

  function refreshSnapshot() {
    setSnapshot(new Date().toISOString().slice(11, 19))
    setNotification('Preview snapshot refreshed. Sample data is retained; no server request was made.')
  }

  function updateOrder(action: 'start' | 'complete') {
    if (!selectedOrder) return
    if (action === 'complete') {
      setOrders(current => current.filter(order => order.id !== selectedOrder.id))
    } else {
      setOrders(current => current.map(order => order.id === selectedOrder.id ? { ...order, status: 'InProgress' } : order))
    }
    setNotification(`${selectedOrder.id} ${action === 'complete' ? 'completed' : 'started'} in this preview. Equipment service state is unchanged.`)
    setSelectedOrder(null)
  }

  function returnToService() {
    if (!selectedAsset) return
    setAssets(current => current.filter(asset => asset.id !== selectedAsset.id))
    setNotification(`${selectedAsset.name} returned to service in this preview.`)
    setSelectedAsset(null)
  }

  const columns: TableColumn<DashboardWorkOrder>[] = [
    { id: 'id', header: 'Ticket ID', render: order => <span className="fo-code text-primary">{order.id}</span> },
    { id: 'asset', header: 'Asset & Tag', render: order => <EntitySummaryCell title={order.asset} subtitle={<span className="fo-code">TAG: {order.tag}</span>} /> },
    { id: 'priority', header: 'Priority', render: order => <PriorityBadge priority={order.priority} /> },
    { id: 'sla', header: 'SLA Due', render: order => <span className={`fo-code ${order.overdue ? 'text-error' : 'text-primary'}`}>{order.sla}</span> },
    { id: 'tech', header: 'Lead Tech', render: order => order.technician ? <UserIdentity name={order.technician} /> : <span className="italic text-muted">Unassigned</span> },
    { id: 'action', header: 'Quick Action', className: 'text-right', render: order => <RowActions label={`Actions for ${order.id}`}>{order.technician ? <Button variant="secondary" onClick={() => setSelectedOrder(order)} aria-label={`Manage ${order.id}`}>Manage</Button> : <Link className="fo-button fo-button--primary" to={`/work-orders?assign=${order.id}`}>Assign</Link>}</RowActions> },
  ]

  return (
    <div className="dashboard-content space-y-space-xl">
      <PageHeader
        title="Operations Overview & Metric Summary"
        eyebrow="Executive Console"
        metadata={<><StatusBadge tone="warning" live>Preview snapshot: UTC {snapshot}</StatusBadge><StatusBadge tone="info" dot={false}>ETag #4409-LIVE · Sample</StatusBadge></>}
        actions={<><Button variant="secondary" onClick={refreshSnapshot}><RefreshCw size={16} aria-hidden="true" />Refresh Data</Button><Link className="fo-button fo-button--primary" to="/work-orders?create=true"><ClipboardList size={16} aria-hidden="true" />New Work Order</Link></>}
      />

      <NoticeBanner title="Interactive preview" icon={<Gavel size={20} />} tone="warning">
        Sample data from the operations mockup. Actions update this page locally and reset on reload.
      </NoticeBanner>

      <section aria-label="Operational summary" className="dashboard-kpis">
        <MetricCard label="Total Assets" value={148} unit="Units" icon={<Factory size={20} className="text-secondary" />}>
          <div className="fo-actions"><StatusBadge tone="success">{112 + returnedCount} Active</StatusBadge><StatusBadge tone="warning">{28 - returnedCount} Maint</StatusBadge><StatusBadge dot={false}>8 Ret</StatusBadge></div>
        </MetricCard>
        <MetricCard label="Active Work Orders" value={42 - completedCount} unit="Open tickets" icon={<ClipboardList size={20} className="text-primary" />}>
          <div className="fo-actions"><StatusBadge tone="info" dot={false}>14 Open</StatusBadge><StatusBadge dot={false}>{assignedCount} Assigned</StatusBadge><StatusBadge tone="warning" dot={false}>{inProgressCount} In-Prog</StatusBadge></div>
        </MetricCard>
        <MetricCard label="Critical Overdue" value={String(3 - criticalCompleted).padStart(2, '0')} unit="SLA breached" tone="danger" icon={<TriangleAlert size={20} className="text-error" />}>
          <div className="flex justify-between gap-3 text-error text-body-sm"><span>Requires Immediate Escalation</span><StatusBadge tone="danger" dot={false}>Action Req</StatusBadge></div>
        </MetricCard>
        <MetricCard label="Resolved Lifecycle" value={310 + completedCount} unit="Resolved" tone="success" icon={<CircleCheck size={20} className="text-tertiary" />}>
          <div className="fo-actions text-body-sm"><span className="text-tertiary">{310 + completedCount} Completed</span><span className="text-muted">9 Cancelled</span></div>
        </MetricCard>
        <MetricCard label="Tech Availability" value={18} unit="Roster total" icon={<HardHat size={20} className="text-secondary" />}>
          <div className="fo-actions"><StatusBadge tone="success">13 Ready</StatusBadge><StatusBadge tone="warning">5 Dispatched</StatusBadge></div>
        </MetricCard>
      </section>

      <Card className="dashboard-mttr p-space-lg flex flex-wrap justify-between items-center gap-4">
        <div className="fo-identity"><span className="dashboard-gauge"><Gauge size={28} /></span><div><div className="fo-actions"><h2 className="text-title-sm">Facility Mean Time To Resolution (MTTR)</h2><StatusBadge tone="success" dot={false}>4.2h Avg</StatusBadge></div><p className="text-body-sm text-muted mt-1">Continuous rolling hardware turnaround based on active asset state changes</p></div></div>
        <SparklineMetric label="Shift Workload Runrate" value="92.4% Optimal" data={workloadTrend} />
      </Card>

      <section aria-label="Priority work and maintenance" className="dashboard-workspace">
        <Card className="dashboard-orders overflow-hidden min-w-0 flex flex-col">
          <PanelHeader title="Urgent & Overdue Work Orders" icon={<ClipboardList size={20} className="text-error" />} badge={<StatusBadge tone="danger" dot={false}>{3 - criticalCompleted} Escalations</StatusBadge>} actions={<span className="fo-label text-muted">Sorted by SLA Expiry</span>} />
          <DataTable label="Urgent and overdue work orders" columns={columns} rows={orders} getRowId={order => order.id} emptyMessage="No priority work orders in this preview." />
          <div className="dashboard-panel-footer mt-auto"><span>Displaying {orders.length} priority records of {42 - completedCount} active tickets</span><Link to="/work-orders" className="fo-actions text-primary hover:underline">View All Tickets<ArrowRight size={14} aria-hidden="true" /></Link></div>
        </Card>
        <Card className="dashboard-maintenance overflow-hidden min-w-0 flex flex-col">
          <PanelHeader title="Equipment in Maintenance" icon={<Wrench size={20} className="text-primary" />} badge={<StatusBadge tone="warning" dot={false}>status=1</StatusBadge>} actions={<span className="fo-label text-muted">ETag Guarded</span>} />
          <div className="p-space-md space-y-space-sm flex-1">
            {assets.map(asset => <MaintenanceQueueCard key={asset.id} name={asset.name} assetTag={`TAG: ${asset.assetTag}`} location={asset.location} status={asset.status} workOrder={<Link to={`/work-orders?order=${asset.workOrderId}`} className="text-secondary hover:underline text-body-sm">WO: #{asset.workOrderId}</Link>} onReturnToService={() => setSelectedAsset(asset)} />)}
            {!assets.length && <p className="text-muted p-4">All displayed equipment has returned to service.</p>}
          </div>
          <div className="dashboard-panel-footer"><span>25 additional assets in active service schedule</span><Link className="text-secondary hover:underline" to="/assets?status=Maintenance">View maintenance assets</Link></div>
        </Card>
      </section>

      <section aria-label="Diagnostic camera previews" className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        {dashboardCameras.map(camera => <CameraPreviewCard key={camera.cameraId} {...camera} />)}
      </section>

      <section aria-label="Session and concurrency preview" className="dashboard-session">
        <div className="fo-actions gap-4">
          <div className="fo-identity"><Timer size={20} className="text-primary" /><div><div className="fo-label text-muted">Demo Session TTL</div><div className="fo-code text-primary">{sessionSeconds > 0 ? `${Math.floor(sessionSeconds / 60)}m ${String(sessionSeconds % 60).padStart(2, '0')}s remaining` : 'Preview session expired'}</div></div></div>
          <div className="fo-identity"><ShieldCheck size={20} className="text-tertiary" /><div><div className="fo-label text-muted">Active Role Scopes</div><div className="text-body-sm"><span className="text-tertiary">Administrator</span> <span className="text-muted">|</span> <span className="text-secondary">Supervisor</span></div></div></div>
          <div className="fo-identity"><CircleCheck size={20} className="text-secondary" /><div><div className="fo-label text-muted">Optimistic Concurrency</div><div className="text-body-sm text-secondary">SQL RowVersion & ETag · Preview</div></div></div>
        </div>
        <div className="fo-actions"><span className="fo-code text-muted">API Cluster: us-east-core01</span><Button variant="secondary" onClick={() => { setSessionSeconds(15 * 60); setNotification('Preview session timer renewed. Authentication is not connected.') }}><RefreshCw size={16} aria-hidden="true" />Renew Session</Button></div>
      </section>

      <Modal open={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Work Order Action Hub" description={selectedOrder?.id}
        footer={<><Button variant="secondary" onClick={() => setSelectedOrder(null)}>Dismiss</Button><Button variant="secondary" disabled={selectedOrder?.status === 'InProgress'} onClick={() => updateOrder('start')}>Start Work Order</Button><Button onClick={() => updateOrder('complete')}>Signoff & Complete</Button></>}>
        {selectedOrder && <div className="space-y-4"><DetailList items={[{ id: 'asset', label: 'Target Machinery', value: selectedOrder.asset }, { id: 'priority', label: 'Severity Level', value: <PriorityBadge priority={selectedOrder.priority} /> }, { id: 'status', label: 'Workflow State', value: selectedOrder.status }, { id: 'etag', label: 'Concurrency Token', value: <IdentifierTag>{selectedOrder.etag}</IdentifierTag> }]} /><p className="text-muted">Select a supervisor operation for this preview. Completing a work order leaves the equipment in maintenance until a separate return-to-service confirmation.</p></div>}
      </Modal>

      <ConfirmationDialog open={!!selectedAsset} onClose={() => setSelectedAsset(null)} title="Return Asset to Service" confirmLabel="Commit Status Update" onConfirm={returnToService}>
        {selectedAsset && <div className="space-y-4"><DetailList items={[{ id: 'id', label: 'Target Asset ID', value: <IdentifierTag>{selectedAsset.id}</IdentifierTag> }, { id: 'name', label: 'Equipment', value: selectedAsset.name }, { id: 'etag', label: 'If-Match Header (ETag)', value: <IdentifierTag>{selectedAsset.etag}</IdentifierTag> }]} /><NoticeBanner tone="warning">This preview changes the equipment to Operational locally. Production transitions must validate the ETag before updating the asset.</NoticeBanner></div>}
      </ConfirmationDialog>
      <Toast open={!!notification} title="Preview updated" tone="info" onDismiss={() => setNotification('')}>{notification}</Toast>
    </div>
  )
}
