import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout'
import { OverviewPage } from '../../features/dashboard/OverviewPage'
import { AssetsPage } from '../../features/assets/AssetsPage'
import { WorkOrdersPage } from '../../features/work-orders/WorkOrdersPage'
import { TechniciansPage } from '../../features/technicians/TechniciansPage'
import { MaintenanceHistoryPage } from '../../features/maintenance/MaintenanceHistoryPage'
import { MonitoringPage } from '../../features/monitoring/MonitoringPage'
import { AnalyticsPage } from '../../features/analytics/AnalyticsPage'
import { AdministrationPage } from '../../features/administration/AdministrationPage'
import { SettingsPage } from '../../features/settings/SettingsPage'
import { AuditPage } from '../../features/audit/AuditPage'
import { AuthPage } from '../../features/auth/AuthPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/assets/*" element={<AssetsPage />} />
        <Route path="/work-orders/*" element={<WorkOrdersPage />} />
        <Route path="/technicians/*" element={<TechniciansPage />} />
        <Route path="/maintenance/*" element={<MaintenanceHistoryPage />} />
        <Route path="/monitoring" element={<MonitoringPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
+        <Route path="/administration/*" element={<AdministrationPage />} />
        <Route path="/audit" element={<AuditPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/overview" replace />} />
    </Routes>
  )
}
