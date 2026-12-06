import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import { Button, EntitySelect, FormField, Modal, PasswordInput, Select, TextInput } from '../../components/ui'
import { roleOptions, technicians, validateNewAccount } from './userManagementData'
import type { AccountRole, NewAccount } from './userManagementData'

export function CreateUserDialog({ existingEmails, onClose, onCreate }: { existingEmails: readonly string[]; onClose: () => void; onCreate: (account: NewAccount) => void }) {
  const formId = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [role, setRole] = useState<AccountRole>('Technician')
  const [technicianId, setTechnicianId] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '').trim().toLowerCase()
    const validation = validateNewAccount(email, String(data.get('password') ?? ''), existingEmails)
    setErrors(validation)
    if (Object.keys(validation).length) {
      const name = validation.email ? 'email' : 'password'
      formRef.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus()
      return
    }
    // Passwords are validated for the preview but never retained in account state.
    event.currentTarget.reset()
    onCreate({ email, role, technicianId })
  }

  return (
    <Modal open onClose={onClose} title="Create User Account" description="Issue operational credentials & assign RBAC scope"
      className="user-management-overlay"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}><UserPlus size={16} aria-hidden="true" />Provision Account</Button></>}>
      <form id={formId} ref={formRef} onSubmit={submit} noValidate className="space-y-space-lg">
        <FormField label="User Email / Enterprise SSO Identifier" required hint="Must use the registered fleetops.internal domain." error={errors.email}>
          {field => <TextInput {...field} name="email" type="email" autoComplete="off" maxLength={254} placeholder="j.doe@fleetops.internal" />}
        </FormField>
        <PasswordInput name="password" label="Initial Password" required minLength={12} maxLength={128} autoComplete="new-password" error={errors.password} requirements="12–128 characters; at least one uppercase letter, number, and punctuation symbol." />
        <FormField label="Initial Authorization Role">{field => <Select {...field} value={role} onChange={event => setRole(event.target.value as AccountRole)}>{roleOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</Select>}</FormField>
        <EntitySelect label="Bind to Technician Record (Optional)" options={technicians} value={technicianId} onValueChange={setTechnicianId} placeholder="No technician binding" />
        <p className="text-body-sm text-muted">Preview only. No credentials are stored and no activation email is sent.</p>
      </form>
    </Modal>
  )
}
