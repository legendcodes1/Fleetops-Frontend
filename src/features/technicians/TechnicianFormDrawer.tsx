import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { Button, Drawer, FormField, IdentifierTag, NoticeBanner, SegmentedControl, TextInput } from '../../components/ui'
import { normalizeTechnician, validateTechnician } from '../fleet/technicianPreview'
import type { PreviewTechnician, TechnicianAvailability, TechnicianErrors, TechnicianInput } from '../fleet/technicianPreview'

export function TechnicianFormDrawer({ technician, technicians, onClose, onSave }: {
  technician?: PreviewTechnician
  technicians: readonly PreviewTechnician[]
  onClose: () => void
  onSave: (input: TechnicianInput) => string | undefined
}) {
  const formId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [availability, setAvailability] = useState<TechnicianAvailability>(technician?.availability ?? 0)
  const [errors, setErrors] = useState<TechnicianErrors>({})
  const [submitError, setSubmitError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const input = normalizeTechnician({ name: String(data.get('name') ?? ''), email: String(data.get('email') ?? ''), specialization: String(data.get('specialization') ?? ''), availability })
    const validation = validateTechnician(input, technicians, technician?.id)
    setErrors(validation)
    setSubmitError('')
    const firstError = Object.keys(validation)[0]
    if (firstError) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus()
      return
    }
    setSubmitError(onSave(input) ?? '')
  }

  return (
    <Drawer open title={technician ? 'Edit Technician' : 'Add Technician'}
      description={technician ? 'PUT /api/technicians/{id} · Local preview' : 'Administrator-only registration · Local preview'}
      onClose={onClose} className="fleet-operations-overlay technician-drawer"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}>{technician ? 'Save Changes' : 'Add Technician'}</Button></>}>
      <form id={formId} ref={formRef} noValidate onSubmit={submit} className="technician-form space-y-space-lg">
        {technician && <NoticeBanner title="ETag Concurrency Guarded" tone="warning" icon={<Lock size={18} />}><IdentifierTag>If-Match: {technician.etag}</IdentifierTag></NoticeBanner>}
        <FormField label="Full Name" required hint="Maximum 200 characters." error={errors.name}>{field => <TextInput {...field} name="name" autoComplete="name" maxLength={200} defaultValue={technician?.name} />}</FormField>
        <FormField label="Email Address" required hint="Maximum 254 characters." error={errors.email}>{field => <TextInput {...field} name="email" type="email" autoComplete="email" maxLength={254} defaultValue={technician?.email} />}</FormField>
        <FormField label="Specialization" required hint="Maximum 200 characters." error={errors.specialization}>{field => <TextInput {...field} name="specialization" maxLength={200} defaultValue={technician?.specialization} placeholder="Hydraulics & Seals" />}</FormField>
        <div className="space-y-2"><p className="font-medium">Availability Status</p><SegmentedControl label="Availability Status" value={String(availability)} onValueChange={value => setAvailability(Number(value) as TechnicianAvailability)} options={[{ value: '0', label: '0: Available' }, { value: '1', label: '1: Unavailable' }]} /><p className="text-body-sm text-muted">Manually managed. Availability is not automatically calculated from workload.</p></div>
        {technician && <div className="space-y-1"><div className="fo-label text-muted">Technician GUID</div><IdentifierTag>{technician.guid}</IdentifierTag></div>}
        <NoticeBanner tone="neutral" icon={<ShieldCheck size={18} />}>Technicians cannot be deleted to preserve maintenance record integrity.</NoticeBanner>
        {submitError && <p role="alert" className="text-error">{submitError}</p>}
      </form>
    </Drawer>
  )
}
