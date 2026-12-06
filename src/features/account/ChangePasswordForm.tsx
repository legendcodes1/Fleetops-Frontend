import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Circle, CircleCheck, KeyRound, ShieldCheck } from 'lucide-react'
import { Button, PasswordInput } from '../../components/ui'
import { passwordRules, validatePasswordChange } from './accountData'
import type { PasswordChangeInput, PasswordErrors } from './accountData'

const emptyPasswords: PasswordChangeInput = { currentPassword: '', newPassword: '', confirmPassword: '' }

export function ChangePasswordForm({ onValidated }: { onValidated: () => void }) {
  const formRef = useRef<HTMLFormElement>(null)
  const requirementsId = useId()
  const [values, setValues] = useState<PasswordChangeInput>(emptyPasswords)
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [submitted, setSubmitted] = useState(false)
  const [visibilityRevision, setVisibilityRevision] = useState(0)
  const [status, setStatus] = useState('')
  const matchError = values.confirmPassword && values.confirmPassword !== values.newPassword ? 'Passwords do not match.' : errors.confirmPassword

  function update(field: keyof PasswordChangeInput, value: string) {
    const next = { ...values, [field]: value }
    setValues(next)
    if (submitted) setErrors(validatePasswordChange(next))
    setStatus('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validatePasswordChange(values)
    setSubmitted(true)
    setErrors(validation)
    const firstError = Object.keys(validation)[0]
    if (firstError) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${firstError}"]`)?.focus()
      return
    }
    // The conversion is a UI preview: never persist or log password values.
    setValues(emptyPasswords)
    setErrors({})
    setSubmitted(false)
    setVisibilityRevision(revision => revision + 1)
    setStatus('Password update request validated (demo mode). No credentials were changed.')
    onValidated()
  }

  return (
    <form ref={formRef} noValidate aria-label="Change Password" onSubmit={submit} className="account-password-form space-y-space-lg">
      <PasswordInput key={`current-${visibilityRevision}`} name="currentPassword" label="Current Password" visibilityLabel="current password" required autoComplete="current-password" value={values.currentPassword} onChange={event => update('currentPassword', event.target.value)} placeholder="Enter current password" error={errors.currentPassword} />
      <PasswordInput key={`new-${visibilityRevision}`} name="newPassword" label="New Password" visibilityLabel="new password" required autoComplete="new-password" minLength={12} maxLength={128} value={values.newPassword} onChange={event => update('newPassword', event.target.value)} placeholder="Enter new password" error={errors.newPassword} aria-describedby={requirementsId} />
      <PasswordInput key={`confirm-${visibilityRevision}`} name="confirmPassword" label="Confirm New Password" visibilityLabel="confirm new password" required autoComplete="new-password" maxLength={128} value={values.confirmPassword} onChange={event => update('confirmPassword', event.target.value)} placeholder="Re-enter new password" error={matchError} />
      <div id={requirementsId} className="account-password-requirements"><h3 className="fo-label text-muted mb-3">Password Complexity Requirements</h3><ul aria-label="Password complexity requirements" className="account-password-rules">{passwordRules.map(rule => {
        const passed = rule.test(values.newPassword)
        return <li key={rule.id} className={passed ? 'text-tertiary' : 'text-muted'}>{passed ? <CircleCheck size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}<span><span className="sr-only">{passed ? 'Met: ' : 'Not met: '}</span>{rule.label}</span></li>
      })}</ul><p className="sr-only" aria-live="polite">{passwordRules.filter(rule => rule.test(values.newPassword)).length} of 5 password requirements met.</p></div>
      <div className="fo-identity items-start text-body-sm text-muted"><ShieldCheck size={18} className="text-primary shrink-0" aria-hidden="true" /><p>In production, updating your password revokes active sessions and requires re-authentication. This preview only validates the form.</p></div>
      <div className="account-password-actions">{status && <p className="text-body-sm text-tertiary" aria-live="polite">{status}</p>}<Button type="submit"><KeyRound size={16} aria-hidden="true" />Update Password</Button></div>
    </form>
  )
}
