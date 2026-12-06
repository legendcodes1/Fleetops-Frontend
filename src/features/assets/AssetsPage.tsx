import { useState } from 'react'
import type { Key } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Archive, ArrowDown, ArrowUp, Download, Factory, History, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { Button, Card, ConfirmationDialog, DataTable, EntitySummaryCell, FilterSelect, IconButton, IdentifierTag, MetricStrip, NoticeBanner, PageHeader, Pagination, RowActions, SearchInput, SegmentedControl, StatusBadge, TimestampDisplay, Toast } from '../../components/ui'
import type { TableColumn } from '../../components/ui'
import { useFleetPreview } from '../fleet/useFleetPreview'
import { inventoryCsv, isActiveOrder } from '../fleet/fleetPreview'
import type { FleetCommand, PreviewAsset } from '../fleet/fleetPreview'
import { usePreviewFeedback } from '../fleet/usePreviewFeedback'
import { AssetFormDialog, AssetHistoryDrawer, AssetTransitionDialog } from './AssetDialogs'
import type { AssetStatus } from '../../types/domain'

type AssetOverlay = { kind: 'create' } | { kind: 'edit' | 'history' | 'delete'; asset: PreviewAsset } | { kind: 'transition'; asset: PreviewAsset; status: AssetStatus }
const statuses: AssetStatus[] = ['Operational', 'Maintenance', 'Retired']

export function AssetsPage() {
  const { state, execute } = useFleetPreview()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<'createdAt' | 'name' | 'serialNumber' | 'status'>('createdAt')
  const [descending, setDescending] = useState(true)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [selectedIds, setSelectedIds] = useState<Key[]>([])
  const [overlay, setOverlay] = useState<AssetOverlay | null>(null)
  const { feedback, notify, dismiss } = usePreviewFeedback()
  const status = statuses.includes(params.get('status') as AssetStatus) ? params.get('status')! : 'all'
  const count = (value: AssetStatus) => state.assets.filter(asset => asset.status === value).length
  const activeOrders = (asset: PreviewAsset) => state.orders.filter(order => order.assetId === asset.id && isActiveOrder(order)).length
  const filtered = state.assets.filter(asset => (status === 'all' || asset.status === status) && `${asset.name} ${asset.serialNumber} ${asset.category}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a[sortKey].localeCompare(b[sortKey]) * (descending ? -1 : 1))
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selected = state.assets.filter(asset => selectedIds.includes(asset.id))

  function commit(command: FleetCommand, message: string) {
    const error = execute(command)
    if (!error) { setOverlay(null); notify(`${message} in this preview.`) }
    return error
  }
  function exportInventory() {
    const rows = selected.length ? selected : filtered
    const url = URL.createObjectURL(new Blob(['\uFEFF', inventoryCsv(rows)], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url; anchor.download = 'fleetops-inventory.csv'; anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify(`Exported ${rows.length} ${selected.length ? 'selected' : 'filtered'} assets.`)
  }

  const columns: TableColumn<PreviewAsset>[] = [
    { id: 'name', header: 'Asset Equipment & Model', render: asset => <EntitySummaryCell icon={<Factory size={22} className="text-secondary" />} title={<span className={asset.status === 'Retired' ? 'line-through text-muted' : ''}>{asset.name}</span>} subtitle={`Category: ${asset.category}`} /> },
    { id: 'serial', header: 'Serial Number', render: asset => <IdentifierTag>{asset.serialNumber}</IdentifierTag> },
    { id: 'status', header: 'Lifecycle State', render: asset => <StatusBadge tone={asset.status === 'Operational' ? 'success' : asset.status === 'Maintenance' ? 'warning' : 'neutral'}>{asset.status}</StatusBadge> },
    { id: 'created', header: 'Created / Synchronized', render: asset => <TimestampDisplay date={asset.createdAt} locale="en-US" options={{ dateStyle: 'medium', timeZone: 'UTC' }} detail={`Updated: ${asset.updatedAt.slice(0, 10)}`} /> },
    { id: 'etag', header: 'Active ETag', render: asset => <IdentifierTag>{asset.etag}</IdentifierTag> },
    { id: 'orders', header: 'Linked Work Orders', render: asset => <Link className="text-secondary hover:underline" to={`/work-orders?asset=${asset.id}`}>{activeOrders(asset)} Active WOs</Link> },
    { id: 'actions', header: 'Lifecycle Actions', render: asset => <RowActions label={`Actions for ${asset.name}`}>
      {asset.status === 'Operational' && <Button onClick={() => setOverlay({ kind: 'transition', asset, status: 'Maintenance' })}>Send to Maint</Button>}
      {asset.status === 'Maintenance' && <Button variant="secondary" onClick={() => setOverlay({ kind: 'transition', asset, status: 'Operational' })}>Return to Service</Button>}
      <IconButton label={`View history for ${asset.name}`} onClick={() => setOverlay({ kind: 'history', asset })}><History size={16} /></IconButton>
      <IconButton label={`Edit ${asset.name}`} disabled={asset.status === 'Retired'} onClick={() => setOverlay({ kind: 'edit', asset })}><Pencil size={16} /></IconButton>
      {asset.status !== 'Retired' && <IconButton label={`Retire ${asset.name}`} title={activeOrders(asset) ? 'Resolve active work orders before retiring equipment' : 'Retire equipment'} disabled={activeOrders(asset) > 0} onClick={() => setOverlay({ kind: 'transition', asset, status: 'Retired' })}><Archive size={16} /></IconButton>}
      {!state.orders.some(order => order.assetId === asset.id) && <IconButton label={`Delete ${asset.name}`} onClick={() => setOverlay({ kind: 'delete', asset })}><Trash2 size={16} /></IconButton>}
    </RowActions> },
  ]
  return (
    <div className="fleet-operations space-y-space-lg">
      <PageHeader title="Asset Inventory & Equipment Lifecycle" description="Manage industrial machinery, serial tracking, maintenance states, and equipment history."
        metadata={<StatusBadge tone="info" dot={false}>Shared local preview · {state.assets.length} sample assets</StatusBadge>}
        actions={<><Button variant="secondary" onClick={exportInventory} disabled={!filtered.length && !selected.length}><Download size={16} />{selected.length ? 'Export Selected' : 'Export Inventory'}</Button><Button onClick={() => setOverlay({ kind: 'create' })}><Plus size={16} />Register New Asset</Button></>}
      />
      <section aria-label="Asset summary"><MetricStrip items={[
        { id: 'total', label: 'Total Cataloged', value: `${state.assets.length} Units`, icon: <Factory size={18} /> },
        { id: 'operational', label: 'Operational', value: `${count('Operational')} Ready`, detail: `${state.assets.length ? (count('Operational') / state.assets.length * 100).toFixed(1) : '0'}% of registry` },
        { id: 'maintenance', label: 'In Maintenance', value: `${count('Maintenance')} Offline / WO` },
        { id: 'retired', label: 'Decommissioned', value: `${count('Retired')} Retired` },
      ]} /></section>
      <Card className="fleet-filter-bar">
        <SearchInput label="Search assets" placeholder="Search equipment, serial numbers, categories…" value={query} onValueChange={value => { setQuery(value); setPage(1) }} />
        <SegmentedControl label="Asset lifecycle filter" value={status} onValueChange={value => { const next = new URLSearchParams(params); if (value === 'all') next.delete('status'); else next.set('status', value); setParams(next, { replace: true }); setPage(1) }} options={[{ value: 'all', label: 'All', count: state.assets.length }, ...statuses.map(value => ({ value, label: value, count: count(value) }))]} />
        <div className="fo-actions"><FilterSelect label="Sort" value={sortKey} onChange={event => { setSortKey(event.target.value as typeof sortKey); setPage(1) }} options={[{ value: 'createdAt', label: 'Created At' }, { value: 'name', label: 'Asset Name' }, { value: 'serialNumber', label: 'Serial Number' }, { value: 'status', label: 'Lifecycle Status' }]} /><IconButton label={descending ? 'Sort ascending' : 'Sort descending'} onClick={() => setDescending(value => !value)}>{descending ? <ArrowDown size={16} /> : <ArrowUp size={16} />}</IconButton></div>
      </Card>
      {selected.length > 0 && <div className="fo-actions text-body-sm"><span>{selected.length} assets selected</span><Button variant="ghost" onClick={() => setSelectedIds([])}>Clear selection</Button></div>}
      <Card className="fleet-table-card"><DataTable label="Asset inventory" columns={columns} rows={visible} getRowId={asset => asset.id} selectedIds={selectedIds} onSelectionChange={setSelectedIds} emptyMessage="No assets match your filters." /><Pagination label="Asset inventory pages" page={currentPage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[2, 20, 50, 100]} /></Card>
      <NoticeBanner title="Capability Gate: Supervisor" icon={<ShieldCheck size={20} />} tone="info">Lifecycle transitions and linked work orders share local preview data. Record versions are checked before changes; reloading resets the sample registry.</NoticeBanner>
      {overlay?.kind === 'create' && <AssetFormDialog onClose={() => setOverlay(null)} onSave={input => { const error = commit({ type: 'createAsset', input }, 'Asset registered'); if (!error) { setQuery(''); setParams({}, { replace: true }); setPage(1) } return error }} />}
      {overlay?.kind === 'edit' && <AssetFormDialog asset={overlay.asset} onClose={() => setOverlay(null)} onSave={input => commit({ type: 'editAsset', id: overlay.asset.id, etag: overlay.asset.etag, input }, 'Specification saved')} />}
      {overlay?.kind === 'transition' && <AssetTransitionDialog asset={overlay.asset} status={overlay.status} onClose={() => setOverlay(null)} onConfirm={reason => commit({ type: 'transitionAsset', id: overlay.asset.id, etag: overlay.asset.etag, status: overlay.status, reason }, `Equipment transitioned to ${overlay.status}`)} />}
      {overlay?.kind === 'history' && <AssetHistoryDrawer asset={overlay.asset} orders={state.orders} onClose={() => setOverlay(null)} />}
      <ConfirmationDialog open={overlay?.kind === 'delete'} title="Delete Asset Record" destructive confirmLabel="Delete Asset" onClose={() => setOverlay(null)} onConfirm={() => { if (overlay?.kind !== 'delete') return; const error = commit({ type: 'deleteAsset', id: overlay.asset.id, etag: overlay.asset.etag }, 'Asset deleted'); if (error) notify(error, 'danger'); else setSelectedIds(ids => ids.filter(id => id !== overlay.asset.id)) }}>
        {overlay?.kind === 'delete' && <p>Delete <strong>{overlay.asset.name}</strong> from the preview registry? This action is available only for assets without linked work orders.</p>}
      </ConfirmationDialog>
      <Toast open={!!feedback.message} title="Asset preview updated" tone={feedback.tone} onDismiss={dismiss}>{feedback.message}</Toast>
    </div>
  )
}
