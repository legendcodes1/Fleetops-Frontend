import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, CheckboxField, CompletionChecklist, DetailList, Drawer, EntitySelect, FormField, IdentifierTag, Modal, NoticeBanner, PriorityBadge, Select, TextArea, TextInput, TimestampDisplay } from '../../components/ui'
import { completionChecks, priorities } from '../fleet/fleetPreview'
import { technicianOptions } from '../fleet/technicianPreview'
import { useFleetPreview } from '../fleet/useFleetPreview'
import type { OrderInput, PreviewAsset, PreviewOrder } from '../fleet/fleetPreview'
import type { WorkOrderPriority } from '../../types/domain'

export function CreateWorkOrderDialog({ assets, initialAssetId = '', onClose, onCreate }: { assets: readonly PreviewAsset[]; initialAssetId?: string; onClose: () => void; onCreate: (input: OrderInput) => string | undefined }) {
  const formId = useId()
  const [assetId, setAssetId] = useState(initialAssetId)
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError(onCreate({ assetId, title: String(data.get('title') ?? ''), description: String(data.get('description') ?? ''), priority: String(data.get('priority')) as WorkOrderPriority, dueDate: String(data.get('dueDate') ?? '') }) ?? '')
  }
  return <Modal open title="Create Work Order" description="Record a fault and schedule maintenance for registered equipment." onClose={onClose} className="fleet-operations-overlay"
    footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}>Create & Dispatch</Button></>}>
    <form id={formId} onSubmit={submit} noValidate className="space-y-space-lg">
      <EntitySelect label="Target Asset" value={assetId} onValueChange={setAssetId} options={assets.map(asset => ({ value: asset.id, label: `${asset.name} (${asset.serialNumber})`, disabled: asset.status === 'Retired' }))} placeholder="Select equipment from the registry" />
      <FormField label="Title / Malfunction Subject" required>{field => <TextInput {...field} name="title" maxLength={200} placeholder="Emergency Hydraulic Seal Replacement" />}</FormField>
      <FormField label="Detailed Fault Description & Safety Instructions" required>{field => <TextArea {...field} name="description" maxLength={4000} rows={4} />}</FormField>
      <div className="fleet-form-columns"><FormField label="Priority Rating">{field => <Select {...field} name="priority" defaultValue="Medium">{priorities.map(priority => <option key={priority}>{priority}</option>)}</Select>}</FormField><FormField label="Target Execution Date" required>{field => <TextInput {...field} type="date" name="dueDate" />}</FormField></div>
      <NoticeBanner tone="info">New orders initialize at Open. Assign a technician before starting execution. The preview does not dispatch a real technician.</NoticeBanner>
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  </Modal>
}

export function AssignTechnicianDialog({ order, onClose, onAssign }: { order: PreviewOrder; onClose: () => void; onAssign: (technicianId: string) => string | undefined }) {
  const { state } = useFleetPreview()
  const fleetTechnicians = technicianOptions(state.technicians)
  const formId = useId()
  const [technicianId, setTechnicianId] = useState(order.technicianId)
  const [error, setError] = useState('')
  return <Modal open title="Assign Technician" description={`${order.id} · ${order.title}`} onClose={onClose} className="fleet-operations-overlay"
    footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}>Save Assignment</Button></>}>
    <form id={formId} onSubmit={event => { event.preventDefault(); setError(onAssign(technicianId) ?? '') }} className="space-y-space-lg">
      <EntitySelect label="Assigned Technician" value={technicianId} onValueChange={setTechnicianId} options={fleetTechnicians} placeholder="Select a technician" />
      <IdentifierTag>If-Match: {order.etag}</IdentifierTag>
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  </Modal>
}

export function CompleteWorkOrderDrawer({ order, asset, onClose, onComplete }: { order: PreviewOrder; asset?: PreviewAsset; onClose: () => void; onComplete: (notes: string, checkedIds: string[], acknowledged: boolean) => string | undefined }) {
  const { state } = useFleetPreview()
  const fleetTechnicians = technicianOptions(state.technicians)
  const formId = useId()
  const [notes, setNotes] = useState('')
  const [checkedIds, setCheckedIds] = useState<string[]>(completionChecks.map(check => check.id))
  const [acknowledged, setAcknowledged] = useState(false)
  const [error, setError] = useState('')
  return <Drawer open title="Complete Work Order" description={`${order.id} · ${order.title}`} onClose={onClose} className="fleet-operations-overlay fleet-completion-drawer"
    footer={<><Button variant="secondary" onClick={onClose}>Dismiss</Button><Button type="submit" form={formId}>Submit & Complete</Button></>}>
    <form id={formId} noValidate className="space-y-space-lg" onSubmit={event => { event.preventDefault(); setError(onComplete(notes, checkedIds, acknowledged) ?? '') }}>
      <div className="fo-panel p-space-md"><DetailList items={[{ id: 'etag', label: 'Concurrency Token (ETag)', value: <IdentifierTag>{order.etag}</IdentifierTag> }, { id: 'asset', label: 'Target Asset', value: asset?.name ?? order.assetId }, { id: 'technician', label: 'Technician', value: fleetTechnicians.find(technician => technician.value === order.technicianId)?.label ?? 'Unassigned' }]} /></div>
      <FormField label="Diagnostic Completion Notes" required hint="Minimum 20 characters required; maximum 4000.">{field => <TextArea {...field} rows={6} minLength={20} maxLength={4000} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Specify actions taken, torque specifications, seal batches used, and test pressures reached…" />}</FormField>
      <div className="text-right fo-code text-muted" aria-live="polite">{notes.length} / 4000</div>
      <div className="fo-panel p-space-md"><CompletionChecklist items={completionChecks} checkedIds={checkedIds} onChange={setCheckedIds} /></div>
      <NoticeBanner tone="warning"><CheckboxField label="I acknowledge the service-state notice" checked={acknowledged} required onChange={event => setAcknowledged(event.target.checked)} description="Completing this order creates a maintenance record in the preview. It does not return the asset to service; a separate supervisor confirmation is required." /></NoticeBanner>
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  </Drawer>
}

export function WorkOrderRecordDrawer({ order, asset, onClose }: { order: PreviewOrder; asset?: PreviewAsset; onClose: () => void }) {
  const { state } = useFleetPreview()
  const fleetTechnicians = technicianOptions(state.technicians)
  return <Drawer open title={order.status === 'Completed' ? 'Maintenance Record' : 'Work Order Details'} description={`${order.id} · ${order.title}`} onClose={onClose} className="fleet-operations-overlay" footer={<Button variant="secondary" onClick={onClose}>Close Record</Button>}>
    <div className="space-y-space-lg"><DetailList items={[{ id: 'asset', label: 'Target Asset', value: asset?.name ?? order.assetId }, { id: 'status', label: 'Status', value: order.status }, { id: 'priority', label: 'Priority', value: <PriorityBadge priority={order.priority.toLowerCase() as Lowercase<WorkOrderPriority>} /> }, { id: 'tech', label: 'Technician', value: fleetTechnicians.find(technician => technician.value === order.technicianId)?.label ?? 'Unassigned' }, { id: 'due', label: 'Due Date', value: order.dueDate }, { id: 'etag', label: 'ETag', value: <IdentifierTag>{order.etag}</IdentifierTag> }]} /><h3 className="text-title-sm">Fault Description</h3><p className="text-muted whitespace-pre-wrap">{order.description}</p>{order.completionNotes && <><h3 className="text-title-sm">Diagnostic Completion Notes</h3><p className="fo-panel p-space-md whitespace-pre-wrap">{order.completionNotes}</p></>}{order.completedAt && <TimestampDisplay date={order.completedAt} />}</div>
  </Drawer>
}
