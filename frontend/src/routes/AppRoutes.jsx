import { Routes, Route } from 'react-router-dom'
import { DashboardLayout } from '../components/layout/DashboardLayout.jsx'
import { DashboardPage } from '../pages/dashboard/DashboardPage.jsx'
import { LoginPage } from '../pages/auth/LoginPage.jsx'
import { RegisterPage } from '../pages/auth/RegisterPage.jsx'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage.jsx'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage.jsx'
import { ChangePasswordPage } from '../pages/settings/ChangePasswordPage.jsx'
import { UserManagementPage } from '../pages/admin/UserManagementPage.jsx'
import { ReportsPage } from '../pages/reports/ReportsPage.jsx'
import { ContactsListPage } from '../pages/contacts/ContactsListPage.jsx'
import { ContactDetailsPage } from '../pages/contacts/ContactDetailsPage.jsx'
import { CompaniesListPage } from '../pages/companies/CompaniesListPage.jsx'
import { CompanyDetailsPage } from '../pages/companies/CompanyDetailsPage.jsx'
import { ProtectedRoute } from './ProtectedRoute.jsx'
import { GuestRoute } from './GuestRoute.jsx'
import { RoleProtectedRoute } from './RoleProtectedRoute.jsx'
import { ROUTE_PATHS } from '../constants/routePaths.js'
import { ROLES } from '../constants/roles.js'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTE_PATHS.HOME} element={<DashboardPage />} />
          <Route path={ROUTE_PATHS.CHANGE_PASSWORD} element={<ChangePasswordPage />} />

          {/* No RoleProtectedRoute wrapper — the `contacts` nav item has no
              `roles` restriction (every logged-in role works with
              contacts); ownership-scoping is a Phase 5B backend concern,
              same pattern as the Dashboard. */}
          <Route path={ROUTE_PATHS.CONTACTS} element={<ContactsListPage />} />
          <Route path={ROUTE_PATHS.CONTACT_DETAILS} element={<ContactDetailsPage />} />

          {/* Phase 6A: Companies Management UI — dummy data, no backend yet,
              same "no roles restriction" reasoning as Contacts above. */}
          <Route path={ROUTE_PATHS.COMPANIES} element={<CompaniesListPage />} />
          <Route path={ROUTE_PATHS.COMPANY_DETAILS} element={<CompanyDetailsPage />} />

          {/* RBAC (Phase 3D): only reachable by an authenticated Admin —
              RoleProtectedRoute redirects anyone else back to HOME. */}
          <Route element={<RoleProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path={ROUTE_PATHS.ADMIN_USERS} element={<UserManagementPage />} />
          </Route>

          {/* RBAC (Phase 4C): Reports/analytics is Admin + Sales Manager
              only. This UI-level redirect is a courtesy, not the real
              security boundary — analytics.routes.js's authorizeRoles is
              what actually blocks the request if someone bypasses this. */}
          <Route element={<RoleProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SALES_MANAGER]} />}>
            <Route path={ROUTE_PATHS.REPORTS} element={<ReportsPage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<GuestRoute />}>
        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
        <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        <Route path={ROUTE_PATHS.RESET_PASSWORD} element={<ResetPasswordPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
