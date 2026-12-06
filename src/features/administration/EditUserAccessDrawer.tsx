import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { HardHat, Save, ShieldCheck, Users } from 'lucide-react'
import { AccountStateToggle, Button, DetailList, Drawer, EntitySelect, IdentifierTag, NoticeBanner, RoleOptionCard } from '../../components/ui'
import { currentAccountId, isLastEnabledAdministrator, roleOptions, technicians } from './userManagementData'
import type { AccountRole, UserAccount } from './userManagementData'

export function EditUserAccessDrawer({ account, accounts, onClose, onSave }: { account: UserAccount; accounts: readonly UserAccount[]; onClose: () => void; onSave: (account: UserAccount) => void }) {
  const [draft, setDraft] = useState(account)
  const [error, setError] = useState('')
  const formId = useId()
  const radioName = useId()
  const protectedAccount = account.id === currentAccountId || isLastEnabledAdministrator(account, accounts)
  const icons = { Administrator: <ShieldCheck size={18} />, Supervisor: <Users size={18} />, Technician: <HardHat size={18} /> }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (protectedAccount && (!draft.enabled || draft.role !== 'Administrator')) {
      setError('This protected administrator must remain enabled with the Administrator role.')
      return
    }
    onSave(draft)
  }

  return (
    <Drawer open onClose={onClose} title="Edit User Access" description={account.email} className="user-management-overlay user-access-drawer"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId}><Save size={16} aria-hidden="true" />Save Access Changes</Button></>}>
      <form id={formId} onSubmit={submit} className="space-y-space-lg">
        <NoticeBanner title="ETag Concurrency Guard" tone="info">Production updates use <IdentifierTag>If-Match: {account.etag}</IdentifierTag>. This preview updates the local directory.</NoticeBanner>
        {protectedAccount && <NoticeBanner tone="warning">{account.id === currentAccountId ? 'Self-protected account: your administrator access must remain enabled.' : 'This is the last enabled administrator. Its role and enabled state are protected.'}</NoticeBanner>}
        <fieldset className="space-y-space-sm">
          <legend className="font-semibold mb-2">Assignable Security Role</legend>
          {roleOptions.map(option => <RoleOptionCard key={option.value} name={radioName} value={option.value} label={option.label} description={option.description} icon={icons[option.value]} checked={draft.role === option.value} disabled={protectedAccount && option.value !== 'Administrator'} onChange={value => setDraft(current => ({ ...current, role: value as AccountRole }))} />)}
        </fieldset>
        <EntitySelect label="Technician Record Binding" value={draft.technicianId} onValueChange={technicianId => setDraft(current => ({ ...current, technicianId }))} options={technicians} placeholder="Unmapped / No Technician Profile" />
        <p className="text-body-sm text-muted">Associates this account with field-service dispatch and maintenance records.</p>
        <div className="fo-panel p-space-md"><AccountStateToggle label="Account Enabled State" checked={draft.enabled} disabled={protectedAccount} onChange={enabled => setDraft(current => ({ ...current, enabled }))} description="Disabling removes access in this preview. Production access changes must revoke active sessions on the server." /></div>
        <DetailList items={[{ id: 'etag', label: 'ETag Signature', value: <IdentifierTag>{account.etag}</IdentifierTag> }, { id: 'endpoint', label: 'Target Endpoint', value: <code className="text-secondary break-all">PUT /api/users/{account.id}/access</code> }]} />
        {error && <p role="alert" className="text-error">{error}</p>}
      </form>
    </Drawer>
  )
}
