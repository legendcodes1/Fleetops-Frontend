import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { clsx } from 'clsx'
import { IconButton, StatusBadge } from './Display'
import { FilterSelect, type SelectOption } from './Forms'

export type NavigationItem = { to: string; label: string; icon?: ReactNode; end?: boolean }
export function SidebarNavigation({ items, brand = 'FleetOps', footer, onNavigate }: { items: readonly NavigationItem[]; brand?: ReactNode; footer?: ReactNode; onNavigate?: () => void }) {
  return <div className="fo-sidebar"><div className="fo-sidebar-brand">{brand}</div><nav aria-label="Primary navigation" className="fo-sidebar-links">{items.map(item => <NavLink key={item.to} aria-label={item.label} title={item.label} to={item.to} end={item.end} onClick={onNavigate} className={({ isActive }) => clsx('fo-nav-link', isActive && 'fo-nav-link--active')}>{item.icon}<span>{item.label}</span></NavLink>)}</nav>{footer && <div className="fo-sidebar-footer">{footer}</div>}</div>
}
export function AppHeader({ title, environment, status, actions }: { title: ReactNode; environment?: ReactNode; status?: ReactNode; actions?: ReactNode }) {
  return <header className="fo-app-header"><div className="fo-actions flex-wrap"><div className="font-semibold">{title}</div>{environment && <StatusBadge dot={false}>{environment}</StatusBadge>}{status}</div>{actions && <div className="fo-actions">{actions}</div>}</header>
}
export function AppShell({ navigation, header, children, sidebarLabel = 'Navigation' }: { navigation: ReactNode | ((close: () => void) => ReactNode); header: ReactNode; children: ReactNode; sidebarLabel?: string }) {
  const [expanded, setExpanded] = useState(false)
  const navigationId = useId()
  const mainId = useId()
  return <div className="fo-app-shell"><a className="fo-skip-link" href={`#${mainId}`}>Skip to content</a><div className="fo-mobile-navigation"><IconButton label={expanded ? 'Close navigation' : 'Open navigation'} aria-expanded={expanded} aria-controls={navigationId} onClick={() => setExpanded(!expanded)}>{expanded ? <X size={20} /> : <Menu size={20} />}</IconButton></div><aside id={navigationId} aria-label={sidebarLabel} className={clsx('fo-shell-sidebar', expanded && 'fo-shell-sidebar--open')}>{typeof navigation === 'function' ? navigation(() => setExpanded(false)) : navigation}</aside><div className="fo-shell-content">{header}<main id={mainId} tabIndex={-1} className="fo-main">{children}</main></div></div>
}
export function SystemStatusPanel({ connected, latency, endpoint, syncLabel }: { connected: boolean; latency?: number; endpoint?: string; syncLabel?: string }) {
  return <div className="space-y-2 text-body-sm"><div className="flex justify-between gap-2"><StatusBadge tone={connected ? 'success' : 'danger'}>{connected ? 'Connected' : 'Disconnected'}</StatusBadge>{latency !== undefined && <span className="fo-numeric">{latency}ms</span>}</div>{endpoint && <div className="fo-code break-all text-muted">{endpoint}</div>}{syncLabel && <div className="text-muted">{syncLabel}</div>}</div>
}
export function RoleSwitcher({ roles, value, onValueChange, disabled }: { roles: readonly SelectOption[]; value: string; onValueChange: (role: string) => void; disabled?: boolean }) {
  return <FilterSelect label="Active role" options={roles} value={value} disabled={disabled} onChange={event => onValueChange(event.target.value)} />
}
