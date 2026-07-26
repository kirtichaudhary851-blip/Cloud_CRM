import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { ROUTE_PATHS } from '../constants/routePaths.js'

// Adds a role check on top of ProtectedRoute. Must be nested INSIDE
// <ProtectedRoute /> — it assumes the user is already known to be logged
// in and doesn't repeat the isInitializing/isAuthenticated checks.
//
// IMPORTANT (common beginner mistake): this only hides the UI. It is NOT
// the real security boundary — a curious user can still read this code in
// devtools and see what's behind it. The backend's authorizeRoles
// middleware (auth.middleware.js) is what actually blocks the request; if
// it isn't enforced there too, this component is just UX polish.
//
// Usage:
//   <Route element={<ProtectedRoute />}>
//     <Route element={<RoleProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
//       <Route path={ROUTE_PATHS.ADMIN_USERS} element={<UserManagementPage />} />
//     </Route>
//   </Route>
export function RoleProtectedRoute({ allowedRoles }) {
  const { user } = useAuth()

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to={ROUTE_PATHS.HOME} replace />
  }

  return <Outlet />
}
