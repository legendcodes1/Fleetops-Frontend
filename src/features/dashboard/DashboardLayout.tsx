import { Link, Outlet } from 'react-router-dom'
import { LayoutDashboard, Factory, ClipboardList, HardHat, Users, Settings, Wrench } from 'lucide-react'
import { AppShell, AppHeader, SidebarNavigation, SystemStatusPanel, StatusBadge, UserIdentity, RoleSwitcher } from '../../components/ui'
import { useFleetPreview } from '../fleet/useFleetPreview'
import type { PreviewRole } from '../fleet/fleetPreview'

const navigation = [
  { to: '/overview', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { to: '/assets', label: 'Assets', icon: <Factory size={20} /> },
  { to: '/work-orders', label: 'Work Orders', icon: <ClipboardList size={20} /> },
  { to: '/technicians', label: 'Technicians', icon: <HardHat size={20} /> },
  { to: '/administration', label: 'User Management', icon: <Users size={20} /> },
  { to: '/settings', label: 'My Account', icon: <Settings size={20} /> },
]

export function DashboardLayout({ role = 'Supervisor', name = 'Mark Jensen', subtitle = 'Plant Supervisor', technicianRoleSwitcher = false }: { role?: string; name?: string; subtitle?: string; technicianRoleSwitcher?: boolean }) {
  const { state, execute } = useFleetPreview()
  return (
    <div className="operations-dashboard">
      <AppShell
        navigation={close => (
          <SidebarNavigation
            items={navigation}
            onNavigate={close}
            brand={<div className="flex items-center gap-3"><Wrench className="text-action shrink-0" size={28} /><div>FleetOps<span className="fo-label block text-primary mt-1">Core Telemetry</span></div></div>}
            footer={<SystemStatusPanel connected latency={24} endpoint="localhost:5252 [DEMO]" syncLabel="SYNC · ETAG#4409-PREVIEW" />}
          />
        )}
        header={(
          <AppHeader
            title="FleetOps | Asset & Maintenance Suite"
            environment="DEMO · v2.4.0"
            status={<StatusBadge tone="info">Preview data</StatusBadge>}
            actions={<>{technicianRoleSwitcher ? <div className="technician-role-switcher"><RoleSwitcher value={state.previewRole} roles={[{ value: 'Supervisor', label: 'Supervisor' }, { value: 'Administrator', label: 'Administrator' }]} onValueChange={value => execute({ type: 'setPreviewRole', role: value as PreviewRole })} /></div> : <StatusBadge tone="warning" dot={false}>Role: {role}</StatusBadge>}<UserIdentity name={name} subtitle={subtitle} /><Link to="/settings" className="fo-button fo-button--ghost fo-icon-button" aria-label="My Account"><Settings size={20} /></Link></>}
          />
        )}
      >
        <Outlet />
      </AppShell>
    </div>
  )
}
