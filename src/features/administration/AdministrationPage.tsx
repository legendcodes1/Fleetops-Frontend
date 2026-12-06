import { useEffect, useState } from 'react'
import { HardHat, KeyRound, Link as LinkIcon, ShieldCheck, UserPlus, Users } from 'lucide-react'
import {
  Button, Card, ConfirmationDialog, DataTable, EntitySummaryCell, IdentifierTag,
  MetricCard, NoticeBanner, PageHeader, Pagination, PanelHeader, RowActions,
  SearchInput, StatusBadge, Toast, UserIdentity,
} from '../../components/ui'
import type { TableColumn } from '../../components/ui'
import { CreateUserDialog } from './CreateUserDialog'
import { EditUserAccessDrawer } from './EditUserAccessDrawer'
import { currentAccountId, initialAccounts, isLastEnabledAdministrator, technicians } from './userManagementData'
import type { NewAccount, UserAccount } from './userManagementData'

export function AdministrationPage() {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' }>()
  const [editing, setEditing] = useState<UserAccount | null>(null)
  const [creating, setCreating] = useState(false)
  const [resetting, setResetting] = useState<UserAccount | null>(null)
  const [notification, setNotification] = useState('')
  const [revocations, setRevocations] = useState(0)

  useEffect(() => {
    if (!notification) return
    const timeout = window.setTimeout(() => setNotification(''), 5000)
    return () => window.clearTimeout(timeout)
  }, [notification])

  const search = query.trim().toLowerCase()
  const filtered = accounts.filter(account => `${account.email} ${account.role}`.toLowerCase().includes(search))
  if (sort) filtered.sort((left, right) => {
    const a = sort.key === 'role' ? left.role : left.email
    const b = sort.key === 'role' ? right.role : right.email
    return a.localeCompare(b) * (sort.direction === 'asc' ? 1 : -1)
  })
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const enabledCount = accounts.filter(account => account.enabled).length
  const administrators = accounts.filter(account => account.role === 'Administrator')
  const linkedCount = accounts.filter(account => account.technicianId).length

  function createAccount(account: NewAccount) {
    const id = `fo-usr-${crypto.randomUUID()}`
    const name = account.email.split('@')[0].split(/[._-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    setAccounts(current => [{ ...account, id, name, enabled: true, lastLogin: 'Never signed in', security: 'New account · Preview', etag: `W/"${id}-1"` }, ...current])
    setCreating(false)
    setQuery('')
    setPage(1)
    setNotification(`${account.email} created in this preview. No credentials were stored or email sent.`)
  }

  function saveAccess(draft: UserAccount) {
    const previous = accounts.find(account => account.id === draft.id)
    if (!previous) return
    if ((previous.id === currentAccountId || isLastEnabledAdministrator(previous, accounts)) && (!draft.enabled || draft.role !== 'Administrator')) return
    const changed = previous.role !== draft.role || previous.enabled !== draft.enabled || previous.technicianId !== draft.technicianId
    if (changed) {
      setAccounts(current => current.map(account => account.id === draft.id ? { ...draft, security: draft.enabled ? 'Access changed · Preview' : 'Disabled · Preview', etag: `W/"${crypto.randomUUID()}"` } : account))
      if (previous.enabled) setRevocations(count => count + 1)
    }
    setEditing(null)
    setNotification(changed ? `Access updated for ${draft.email} in this preview. No live sessions were changed.` : 'No access changes to save.')
  }

  function previewReset() {
    if (!resetting) return
    setNotification(`Password reset previewed for ${resetting.email}. No reset email was sent.`)
    setResetting(null)
  }

  const columns: TableColumn<UserAccount>[] = [
    { id: 'email', header: 'Email / Account ID', sortKey: 'email', render: account => <div className={!account.enabled ? 'opacity-60' : undefined}><UserIdentity name={account.name} primaryLabel={<span className={!account.enabled ? 'line-through' : undefined}>{account.email}</span>} subtitle={<IdentifierTag>{account.id}</IdentifierTag>} /></div> },
    { id: 'role', header: 'Role Authorization', sortKey: 'role', render: account => <StatusBadge tone={account.role === 'Administrator' ? 'warning' : account.role === 'Supervisor' ? 'info' : 'neutral'}>{account.role}</StatusBadge> },
    { id: 'technician', header: 'Assigned Technician Record', render: account => {
      const technician = technicians.find(item => item.value === account.technicianId)
      return technician ? <EntitySummaryCell title={<span className="fo-actions"><LinkIcon size={14} className="text-tertiary" aria-hidden="true" />{technician.name}</span>} subtitle={`Tech ID: ${technician.value}`} /> : <span className="text-muted text-body-sm">{account.role === 'Technician' ? 'Unmapped' : 'None (N/A)'}</span>
    } },
    { id: 'status', header: 'Account Status', render: account => <StatusBadge tone={account.enabled ? 'success' : 'danger'}>{account.enabled ? 'Enabled' : 'Disabled'}</StatusBadge> },
    { id: 'security', header: 'Password / Security', render: account => <EntitySummaryCell title={account.lastLogin.startsWith('Revoked') ? account.lastLogin : `Last Login: ${account.lastLogin}`} subtitle={account.security} /> },
    { id: 'actions', header: 'Actions', className: 'text-right', render: account => <RowActions label={`Actions for ${account.email}`}>
      {account.id === currentAccountId && <StatusBadge dot={false}>Self · Protected</StatusBadge>}
      <Button variant="secondary" onClick={() => setEditing({ ...account })} aria-label={`${account.enabled ? 'Edit access for' : 'Enable account for'} ${account.email}`}>{account.enabled ? 'Edit Access' : 'Enable Account'}</Button>
      <Button variant="ghost" onClick={() => setResetting(account)} aria-label={`Reset password for ${account.email}`}><KeyRound size={14} aria-hidden="true" /><span>Reset Password</span></Button>
    </RowActions> },
  ]

  return (
    <div className="user-management space-y-space-lg">
      <NoticeBanner title="Security Enforcement Policy" tone="warning" icon={<ShieldCheck size={22} />}>
        The last enabled administrator cannot be disabled or stripped of its role. Preview actions update the sample directory locally and reset on reload.
      </NoticeBanner>
      <PageHeader title="User Access & Account Management" eyebrow="Security Vault // IAM · SYS.NODE.AUTH-01"
        description="User accounts, role-based authorization, technician record bindings, and password resets."
        actions={<><SearchInput className="user-directory-search" label="Filter accounts" placeholder="Filter by email or role…" value={query} onValueChange={value => { setQuery(value); setPage(1) }} /><Button onClick={() => setCreating(true)}><UserPlus size={16} aria-hidden="true" />Create User Account</Button></>}
      />
      <section aria-label="Identity metrics" className="user-management-metrics">
        <MetricCard label="Total Accounts" value={accounts.length} icon={<Users size={24} className="text-primary" />}><span className="text-body-sm text-tertiary">{enabledCount} Active Records</span></MetricCard>
        <MetricCard label="Privileged Admins" value={String(administrators.length).padStart(2, '0')} icon={<ShieldCheck size={24} className="text-primary" />}><span className="text-body-sm text-primary">{administrators.filter(account => account.enabled).length} Enabled administrators</span></MetricCard>
        <MetricCard label="Linked Technicians" value={linkedCount} icon={<HardHat size={24} className="text-secondary" />}><span className="text-body-sm text-secondary">Bound technician records</span></MetricCard>
        <MetricCard label="Token Revocations" value={String(revocations).padStart(2, '0')} icon={<KeyRound size={24} className="text-tertiary" />}><span className="text-body-sm text-muted">Simulated access-change events</span></MetricCard>
      </section>
      <Card className="user-directory overflow-hidden">
        <PanelHeader title="User Directory" badge={<IdentifierTag>TENANT_ID: US-EAST-PLANT-04</IdentifierTag>} actions={<StatusBadge tone="info" dot={false}>{accounts.length} sample accounts · Local preview</StatusBadge>} />
        <DataTable label="User directory" columns={columns} rows={visible} getRowId={account => account.id} sort={sort} onSortChange={next => { setSort(next); setPage(1) }} emptyMessage="No accounts match your search." />
        <Pagination label="User directory pages" page={currentPage} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} pageSizeOptions={[5, 20, 50, 100]} />
      </Card>
      {editing && <EditUserAccessDrawer key={editing.id} account={editing} accounts={accounts} onClose={() => setEditing(null)} onSave={saveAccess} />}
      {creating && <CreateUserDialog existingEmails={accounts.map(account => account.email)} onClose={() => setCreating(false)} onCreate={createAccount} />}
      <ConfirmationDialog open={!!resetting} onClose={() => setResetting(null)} title="Reset Password" confirmLabel="Preview Password Reset" onConfirm={previewReset}>
        <p className="text-muted">Prepare a password reset for <strong className="text-content break-all">{resetting?.email}</strong>? This preview does not send an email or change credentials.</p>
      </ConfirmationDialog>
      <Toast open={!!notification} title="Directory preview updated" tone="info" onDismiss={() => setNotification('')}>{notification}</Toast>
    </div>
  )
}
