import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, DetailList, Drawer, FormField, IdentifierTag, Modal, NoticeBanner, Select, StatusBadge, TextArea, TextInput, TimestampDisplay } from '../../components/ui'
import { assetClasses } from '../fleet/fleetPreview'
import type { AssetInput, PreviewAsset, PreviewOrder } from '../fleet/fleetPreview'
import type { AssetStatus } from '../../types/domain'

export function AssetFormDialog({ asset, onClose, onSave }: { asset?: PreviewAsset; onClose: () => void; onSave: (input: AssetInput) => string | undefined }) {
  const formId = useId()
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(onSave({ name: String(form.get('name') ?? ''), serialNumber: String(form.get('serial') ?? ''), category: String(form.get('category') ?? ''), assetClass: String(form.get('assetClass')) as AssetInput['assetClass'] }) ?? '')
  }
  return <Modal open title={asset ? 'Edit Asset Specification' : 'Register New Asset'} description={asset ? asset.name : 'Register equipment in the local preview registry.'} onClose={onClose} className="fleet-operations-overlay"
    footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}>{asset ? 'Save Specification' : 'Register Asset'}</Button></>}>
    <form id={formId} onSubmit={submit} className="space-y-space-lg" noValidate>
      <FormField label="Equipment Name" required>{field => <TextInput {...field} name="name" maxLength={120} defaultValue={asset?.name} placeholder="Primary Hydraulic Pump Unit 01" />}</FormField>
      <FormField label="Serial Number" required>{field => <TextInput {...field} name="serial" maxLength={80} defaultValue={asset?.serialNumber} placeholder="SN-HYD-8821-X" />}</FormField>
      <FormField label="Equipment Category" required>{field => <TextInput {...field} name="category" maxLength={120} defaultValue={asset?.category} placeholder="High-Pressure Actuators" />}</FormField>
      <FormField label="Asset Class">{field => <Select {...field} name="assetClass" defaultValue={asset?.assetClass ?? 'Hydraulics'}>{assetClasses.map(value => <option key={value}>{value}</option>)}</Select>}</FormField>
      {asset ? <IdentifierTag>If-Match: {asset.etag}</IdentifierTag> : <StatusBadge tone="success">Initial state: Operational</StatusBadge>}
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  </Modal>
}

export function AssetTransitionDialog({ asset, status, onClose, onConfirm }: { asset: PreviewAsset; status: AssetStatus; onClose: () => void; onConfirm: (reason: string) => string | undefined }) {
  const formId = useId()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const description = status === 'Maintenance' ? 'Transition to Maintenance' : status === 'Operational' ? 'Return to Service' : 'Retire Equipment'
  return <Modal open title="Lifecycle State Transition" description={description} onClose={onClose} className="fleet-operations-overlay"
    footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId} variant={status === 'Retired' ? 'destructive' : 'primary'}>{status === 'Maintenance' ? 'Confirm Transition & Lock' : status === 'Operational' ? 'Confirm Return to Service' : 'Confirm Retirement'}</Button></>}>
    <form id={formId} className="space-y-space-lg" noValidate onSubmit={event => { event.preventDefault(); setError(onConfirm(reason) ?? '') }}>
      <div className="fo-panel p-space-md"><div className="fo-label text-muted mb-2">Target Equipment</div><strong>{asset.name}</strong><div className="mt-2"><IdentifierTag>{asset.id}</IdentifierTag></div></div>
      <NoticeBanner title="ETag Concurrency Guard Header" tone="info"><div className="mb-2">Changes are checked against the selected record's current version.</div><IdentifierTag>If-Match: {asset.etag}</IdentifierTag></NoticeBanner>
      <DetailList items={[{ id: 'from', label: 'Current state', value: asset.status }, { id: 'to', label: 'Requested state', value: status }]} />
      <FormField label={status === 'Maintenance' ? 'Maintenance Reason / Diagnostics Ticket Notes' : 'Transition Notes'} required={status === 'Maintenance'}>{field => <TextArea {...field} value={reason} onChange={event => setReason(event.target.value)} maxLength={4000} rows={3} placeholder="State the reason for this lifecycle change…" />}</FormField>
      <p className="text-body-sm text-muted">Supervisor preview. No live machinery or backend records are changed.</p>
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  </Modal>
}

export function AssetHistoryDrawer({ asset, orders, onClose }: { asset: PreviewAsset; orders: readonly PreviewOrder[]; onClose: () => void }) {
  const completed = orders.filter(order => order.assetId === asset.id && order.status === 'Completed')
  return <Drawer open title="Asset Maintenance History" description={asset.name} onClose={onClose} className="fleet-operations-overlay" footer={<Button variant="secondary" onClick={onClose}>Close History</Button>}>
    <div className="space-y-space-lg"><IdentifierTag>{asset.serialNumber}</IdentifierTag>
      <h3 className="text-title-sm">Lifecycle Events</h3>
      {asset.history.length ? <ol className="space-y-3">{asset.history.map(event => <li key={event.id} className="fo-panel p-space-md"><TimestampDisplay date={event.date} /><p className="mt-2">{event.text}</p></li>)}</ol> : <p className="text-muted">No lifecycle changes recorded in this preview.</p>}
      <h3 className="text-title-sm">Completed Work Orders</h3>
      {completed.length ? completed.map(order => <section key={order.id} className="fo-panel p-space-md space-y-2"><IdentifierTag>{order.id}</IdentifierTag><h4 className="font-semibold">{order.title}</h4><p className="text-muted whitespace-pre-wrap">{order.completionNotes}</p>{order.completedAt && <TimestampDisplay date={order.completedAt} />}</section>) : <p className="text-muted">No completed maintenance records for this asset.</p>}
    </div>
  </Drawer>
}
