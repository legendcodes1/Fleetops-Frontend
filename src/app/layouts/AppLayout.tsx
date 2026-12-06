import {
  Bell,
  Boxes,
  ChevronLeft,
  ClipboardCheck,
  Gauge,
  History,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  Search,
  ChartNoAxesCombined,
  RadioTower,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { DashboardLayout } from '../../features/dashboard/DashboardLayout'

const navigation = [
  { label: 'Overview', to: '/overview', icon: Gauge },
  { label: 'Assets', to: '/assets', icon: Boxes },
  { label: 'Work Orders', to: '/work-orders', icon: Wrench },
  { label: 'Technicians', to: '/technicians', icon: Users },
  { label: 'Maintenance History', to: '/maintenance', icon: History },
  { label: 'Monitoring & Alerts', to: '/monitoring', icon: RadioTower },
  { label: 'Analytics', to: '/analytics', icon: ChartNoAxesCombined },
  { label: 'Users & Administration', to: '/administration', icon: ShieldCheck },
  { label: 'Audit History', to: '/audit', icon: ClipboardCheck },
  { label: 'Settings', to: '/settings', icon: Settings },
] as const

export function AppLayout() {
  const location = useLocation()
  const current =
    navigation.find((item) => location.pathname.startsWith(item.to))?.label ??
    'FleetOps'

  if (location.pathname === '/overview') return <DashboardLayout />
  if (location.pathname.startsWith('/assets') || location.pathname.startsWith('/work-orders')) return <DashboardLayout />
  if (location.pathname.startsWith('/technicians')) return <DashboardLayout technicianRoleSwitcher />
  if (location.pathname === '/settings') return <DashboardLayout />
  if (location.pathname.startsWith('/administration')) return <DashboardLayout role="Administrator" name="Admin Kramer" subtitle="Security Administrator" />

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-800 bg-slate-950 text-slate-100 md:flex">
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="grid size-9 place-items-center rounded-lg bg-blue-600">
            <Wrench className="size-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-semibold tracking-tight">FleetOps</span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-900"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Collapse sidebar
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7">
          <div>
            <p className="text-xs font-medium text-slate-500">FleetOps</p>
            <p className="text-sm font-semibold text-slate-900">{current}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600"
              aria-label="Search"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600"
              aria-label="Notifications"
            >
              <Bell className="size-4" aria-hidden="true" />
            </button>
            <div className="grid size-9 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              FO
            </div>
          </div>
        </header>
        <main className="p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
