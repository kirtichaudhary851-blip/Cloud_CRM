import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { ROUTE_PATHS } from '../constants/routePaths.js'

// Wrap any route that requires login:
//   <Route element={<ProtectedRoute />}>
//     <Route path={ROUTE_PATHS.HOME} element={<App />} />
//   </Route>
export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth()

  // Still checking a leftover token from a page refresh — don't redirect
  // yet, or a valid session would flash to /login before we know better.
  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />
  }

  return <Outlet />
}
