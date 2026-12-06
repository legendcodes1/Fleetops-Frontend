import { useState } from 'react'
import { ArrowDown, ArrowUp, Info, Pencil, Plus, ShieldCheck } from 'lucide-react'
import { Button, Card, DataTable, EntitySummaryCell, FilterSelect, IconButton, IdentifierTag, MetricStrip, PageHeader, Pagination, SearchInput, SegmentedControl, StatusBadge, Toast } from '../../components/ui'
import type { TableColumn } from '../../components/ui'
import { useFleetPreview } from '../fleet/useFleetPreview'
import { usePreviewFeedback } from '../fleet/usePreviewFeedback'
import type { PreviewTechnician, TechnicianInput } from '../fleet/technicianPreview'
import { TechnicianFormDrawer } from './TechnicianFormDrawer'

type TechnicianOverlay = { kind: 'create' } | { kind: 'edit'; technician: PreviewTechnician }
type SortKey = 'name' | 'email' | 'specialization' | 'availability'

export function TechniciansPage() {
  const { state, execute } = useFleetPreview()
  const [query, setQuery] = useState('')
  const [availability, setAvailability] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [descending, setDescending] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [activeRowId, setActiveRowId] = useState<string>()
  const [overlay, setOverlay] = useState<TechnicianOverlay | null>(null)
  const { feedback, notify, dismiss } = usePreviewFeedback()
  const canCreate = state.previewRole === 'Administrator'
  const availableCount = state.technicians.filter(technician => technician.availability === 0).length
  const search = query.trim().toLowerCase()
  const filtered = state.technicians.filter(technician => (availability === 'all' || String(technician.availability) === availability)
    && `${technician.name} ${technician.email} ${technician.specialization}`.toLowerCase().includes(search))
    .sort((left, right) => {
      const comparison = sortKey === 'availability' ? left.availability - right.availability : left[sortKey].localeCompare(right[sortKey])
      return (comparison || left.name.localeCompare(right.name)) * (descending ? -1 : 1)
    })
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function editTechnician(technician: PreviewTechnician) {
    setActiveRowId(technician.id)
    setOverlay({ kind: 'edit', technician })
  }
  function saveTechnician(input: TechnicianInput) {
    if (!overlay) return 'Open a technician record before saving.'
    const error = execute(overlay.kind === 'create' ? { type: 'createTechnician', input } : { type: 'editTechnician', id: overlay.technician.id, etag: overlay.technician.etag, input })
    if (error) return error
    if (overlay.kind === 'create') {
      const position = [...state.technicians, input].sort((a, b) => a.name.localeCompare(b.name)).findIndex(technician => technician.email === input.email)
      setQuery(''); setAvailability('all'); setSortKey('name'); setDescending(false); setPage(Math.floor(position / pageSize) + 1)
    }
    setOverlay(null)
    notify(`${input.name} ${overlay.kind === 'create' ? 'added' : 'updated'} in this preview. Availability remains manually managed.`)
    return undefined
  }

  const columns: TableColumn<PreviewTechnician>[] = [
    { id: 'name', header: 'Technician Name & GUID', render: technician => <EntitySummaryCell title={technician.name} subtitle={<span className="technician-guid">{technician.guid}</span>} /> },
    { id: 'email', header: 'Email', render: technician => <span className="technician-email">{technician.email}</span> },
    { id: 'specialization', header: 'Specialization', render: technician => technician.specialization },
    { id: 'availability', header: 'Availability', render: technician => <StatusBadge tone={technician.availability === 0 ? 'success' : 'warning'}>{technician.availability === 0 ? '0: Available' : '1: Unavailable'}</StatusBadge> },
    { id: 'etag', header: 'RowVersion ETag', render: technician => <IdentifierTag>{technician.etag}</IdentifierTag> },
    { id: 'actions', header: 'Actions', render: technician => <Button variant="ghost" onClick={() => editTechnician(technician)} aria-label={`Edit ${technician.name}`}><Pencil size={14} aria-hidden="true" />Edit</Button> },
  ]

  return (
    <div className="fleet-operations technicians-page space-y-space-lg">
      <PageHeader title="Technician Directory & Availability" description="Manage field service technicians, specializations, and manual availability status."
        metadata={<StatusBadge tone="info" dot={false}>Local preview · {state.technicians.length} sample technicians</StatusBadge>}
        actions={<><StatusBadge tone="warning" dot={false}><ShieldCheck size={14} aria-hidden="true" />Administrator only</StatusBadge><Button disabled={!canCreate} title={!canCreate ? 'Select Administrator in the preview role switcher to add technicians.' : undefined} onClick={() => setOverlay({ kind: 'create' })}><Plus size={16} aria-hidden="true" />Add Technician</Button></>}
      />
      <section aria-label="Technician Availability Summary" className="space-y-2"><MetricStrip items={[
        { id: 'total', label: 'Total Technicians', value: state.technicians.length },
        { id: 'available', label: 'Available (0)', value: availableCount },
        { id: 'unavailable', label: 'Unavailable (1)', value: state.technicians.length - availableCount },
      ]} /><div className="fo-actions text-body-sm text-muted"><Info size={14} aria-hidden="true" />Manual Availability: Not auto-calculated from workload</div></section>
      <Card className="fleet-filter-bar">
        <SearchInput label="Search technicians" placeholder="Search name, email, or specialization…" value={query} onValueChange={value => { setQuery(value); setPage(1) }} />
        <SegmentedControl label="Technician availability filter" value={availability} onValueChange={value => { setAvailability(value); setPage(1) }} options={[{ value: 'all', label: 'All' }, { value: '0', label: '0: Available' }, { value: '1', label: '1: Unavailable' }]} />
        <div className="fo-actions"><FilterSelect label="Sort" value={sortKey} onChange={event => { setSortKey(event.target.value as SortKey); setPage(1) }} options={[{ value: 'name', label: 'Name' }, { value: 'email', label: 'Email' }, { value: 'specialization', label: 'Specialization' }, { value: 'availability', label: 'Availability' }]} /><IconButton label={descending ? 'Sort ascending' : 'Sort descending'} onClick={() => { setDescending(value => !value); setPage(1) }}>{descending ? <ArrowDown size={16} /> : <ArrowUp size={16} />}</IconButton></div>
      </Card>
      <Card className="fleet-table-card technicians-table"><DataTable label="Technician directory" columns={columns} rows={rows} getRowId={technician => technician.id} activeRowId={activeRowId} onRowActivate={editTechnician} emptyMessage="No technicians match your search or availability filter." /><Pagination label="Technician directory pages" page={currentPage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[2, 5, 10, 20]} /></Card>
      <p className="text-body-sm text-muted">Preview role changes apply locally. Technician edits are shared with work-order assignments until the page is reloaded.</p>
      {overlay && <TechnicianFormDrawer key={overlay.kind === 'edit' ? overlay.technician.id : 'create'} technician={overlay.kind === 'edit' ? overlay.technician : undefined} technicians={state.technicians} onClose={() => setOverlay(null)} onSave={saveTechnician} />}
      <Toast open={!!feedback.message} title="Technician preview updated" tone={feedback.tone} onDismiss={dismiss}>{feedback.message}</Toast>
    </div>
  )
}
