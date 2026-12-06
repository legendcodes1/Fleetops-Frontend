import { useState } from 'react'
import { BadgeCheck, KeyRound, LogOut } from 'lucide-react'
import { Button, Card, ConfirmationDialog, DetailList, IdentifierTag, NoticeBanner, PageHeader, PanelHeader, StatusBadge, Toast } from '../../components/ui'
import { usePreviewFeedback } from '../fleet/usePreviewFeedback'
import { accountIdentity } from './accountData'
import { ChangePasswordForm } from './ChangePasswordForm'

export function AccountPage() {
  const [signingOut, setSigningOut] = useState(false)
  const [formRevision, setFormRevision] = useState(0)
  const { feedback, notify, dismiss } = usePreviewFeedback()

  function previewSignOut() {
    setSigningOut(false)
    setFormRevision(revision => revision + 1)
    notify('All-session sign-out previewed. No live access or refresh tokens were revoked.')
  }

  return (
    <div className="account-page space-y-space-xl">
      <PageHeader title="My Account & Security" description="View your authenticated identity, active session details, and manage your password."
        metadata={<StatusBadge tone="info" dot={false}>Account preview · {accountIdentity.role}</StatusBadge>}
        actions={<Button variant="secondary" className="account-signout-button" onClick={() => setSigningOut(true)}><LogOut size={16} aria-hidden="true" />Sign Out All Sessions</Button>}
      />
      <div className="account-content-grid">
        <Card className="account-identity-card overflow-hidden">
          <PanelHeader title="Account Identity" icon={<BadgeCheck size={20} className="text-primary" aria-hidden="true" />} />
          <div className="account-card-body space-y-space-lg">
            <NoticeBanner tone="info">Profile details and role assignments are managed by your Administrator.</NoticeBanner>
            <DetailList items={[
              { id: 'email', label: 'Email', value: accountIdentity.email },
              { id: 'guid', label: 'User ID (GUID)', value: <IdentifierTag>{accountIdentity.userId}</IdentifierTag> },
              { id: 'role', label: 'Assigned Role', value: <StatusBadge tone="warning">{accountIdentity.role}</StatusBadge> },
              { id: 'technician', label: 'Linked Technician ID', value: 'None (Supervisor account)' },
              { id: 'status', label: 'Account Status', value: <StatusBadge tone="success">{accountIdentity.enabled ? 'Enabled' : 'Disabled'}</StatusBadge> },
            ]} />
          </div>
        </Card>
        <Card className="account-password-card overflow-hidden">
          <PanelHeader title="Change Password" icon={<KeyRound size={20} className="text-primary" aria-hidden="true" />} />
          <ChangePasswordForm key={formRevision} onValidated={() => notify('Password form validated. No credentials were stored or changed.')} />
        </Card>
      </div>
      <ConfirmationDialog open={signingOut} title="Sign Out All Sessions?" confirmLabel="Revoke All Sessions" destructive onClose={() => setSigningOut(false)} onConfirm={previewSignOut}>
        <div className="space-y-3"><p>In production, this revokes active access and refresh tokens across all devices and requires signing in again.</p><NoticeBanner tone="info">This local preview clears the password form and shows confirmation. It does not revoke live sessions.</NoticeBanner></div>
      </ConfirmationDialog>
      <Toast open={!!feedback.message} title="Account preview updated" tone={feedback.tone} onDismiss={dismiss}>{feedback.message}</Toast>
    </div>
  )
}
