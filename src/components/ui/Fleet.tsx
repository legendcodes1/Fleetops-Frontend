import { useId } from 'react'
import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { Button } from './Button'
import { Card } from './Card'
import { StatusBadge, IdentifierTag } from './Display'
import { CheckboxField } from './Forms'

export function MaintenanceQueueCard({ name, assetTag, location, status, workOrder, onReturnToService, busy, disabled }: { name: string; assetTag: string; location?: string; status: string; workOrder?: ReactNode; onReturnToService?: () => void; busy?: boolean; disabled?: boolean }) {
  return <Card className="fo-maintenance-card p-space-lg space-y-3"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="text-title-sm">{name}</h3><div className="fo-code text-muted">{assetTag}{location && ` · ${location}`}</div></div><StatusBadge tone="warning">{status}</StatusBadge></div><div className="flex flex-wrap justify-between items-center gap-2">{workOrder}{onReturnToService && <Button variant="secondary" loading={busy} disabled={disabled} onClick={onReturnToService}>Return to Service</Button>}</div></Card>
}
export function CameraPreviewCard({ title, cameraId, imageUrl, status, caption }: { title: string; cameraId: string; imageUrl?: string; status: 'online' | 'standby' | 'offline'; caption?: ReactNode }) {
  return <Card className="overflow-hidden"><div className="fo-camera-preview">{imageUrl ? <img src={imageUrl} alt={`${title} camera view`} loading="lazy" /> : <div className="p-6 text-muted">No camera feed</div>}<StatusBadge tone={status === 'online' ? 'success' : status === 'offline' ? 'danger' : 'neutral'}>{cameraId} · {status}</StatusBadge></div><div className="p-space-md"><h3 className="text-title-sm">{title}</h3>{caption && <p className="text-body-sm text-muted mt-1">{caption}</p>}</div></Card>
}
export function SparklineMetric({ label, value, data }: { label: string; value: ReactNode; data: readonly number[] }) {
  const points = data.filter(Number.isFinite)
  const min = Math.min(...points), max = Math.max(...points)
  const coordinates = points.map((point, index) => `${points.length === 1 ? 50 : index / (points.length - 1) * 100},${max === min ? 15 : 28 - (point - min) / (max - min) * 26}`).join(' ')
  return <div className="fo-actions"><div><div className="fo-label text-muted">{label}</div><div className="fo-numeric font-semibold">{value}</div></div>{points.length > 0 ? <svg viewBox="0 0 100 30" width="120" height="36" role="img" aria-label={`${label}: ${points.join(', ')}`}><polyline fill="none" stroke="currentColor" strokeWidth="2" points={coordinates} className="text-success" />{points.length === 1 && <circle cx="50" cy="15" r="2" fill="currentColor" />}</svg> : <span className="text-muted">No trend data</span>}</div>
}
export type WorkflowStep = { id: string; label: string }
export function WorkflowStepper({ steps, currentId, label = 'Workflow progress', startIndex = 1 }: { steps: readonly WorkflowStep[]; currentId: string; label?: string; startIndex?: number }) {
  const currentIndex = steps.findIndex(step => step.id === currentId)
  return <ol aria-label={label} className="fo-stepper">{steps.map((step, index) => <li key={step.id} aria-current={step.id === currentId ? 'step' : undefined} className={clsx('fo-step', index < currentIndex && 'fo-step--complete')}><span className="fo-step-number" aria-hidden="true">{index < currentIndex ? '✓' : index + startIndex}</span><span>{step.label}</span>{index < currentIndex && <span className="sr-only"> (completed)</span>}</li>)}</ol>
}
export type ChecklistItem = { id: string; label: string; description?: string; required?: boolean }
export function CompletionChecklist({ items, checkedIds, onChange, disabled, label = 'Verification checklist' }: { items: readonly ChecklistItem[]; checkedIds: readonly string[]; onChange: (ids: string[]) => void; disabled?: boolean; label?: string }) {
  return <fieldset className="space-y-3"><legend className="fo-label mb-3">{label}</legend>{items.map(item => <CheckboxField key={item.id} label={item.label} description={item.description} required={item.required} disabled={disabled} checked={checkedIds.includes(item.id)} onChange={event => onChange(event.target.checked ? [...new Set([...checkedIds, item.id])] : checkedIds.filter(id => id !== item.id))} />)}</fieldset>
}
export function RoleOptionCard({ name, value, label, description, icon, checked, onChange, disabled }: { name: string; value: string; label: string; description?: ReactNode; icon?: ReactNode; checked: boolean; onChange: (value: string) => void; disabled?: boolean }) {
  const labelId = useId()
  const descriptionId = useId()
  return <label className="fo-role-option"><input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} disabled={disabled} aria-labelledby={labelId} aria-describedby={description ? descriptionId : undefined} /><span className="flex-1"><strong id={labelId} className="block">{label}</strong>{description && <span id={descriptionId} className="text-body-sm text-muted">{description}</span>}</span>{icon && <span aria-hidden="true">{icon}</span>}</label>
}
export function AccountStateToggle({ checked, onChange, disabled, description = 'Disable to revoke account access.', label = 'Account enabled' }: { checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; description?: string; label?: string }) {
  const id = useId()
  return <div className="fo-check-field"><input id={id} type="checkbox" role="switch" className="fo-switch" checked={checked} disabled={disabled} aria-describedby={`${id}-hint`} onChange={event => onChange(event.target.checked)} /><div><label htmlFor={id} className="font-semibold">{label}</label><p id={`${id}-hint`} className="text-body-sm text-muted">{description}</p></div></div>
}

// Useful when composing an asset context box inside a confirmation dialog.
export function AssetReference({ name, identifier }: { name: string; identifier: string }) {
  return <div className="fo-panel p-space-md"><strong className="block mb-2">{name}</strong><IdentifierTag>{identifier}</IdentifierTag></div>
}
