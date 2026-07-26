import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Spinner } from '../components/common/Spinner.jsx'
import { ROUTE_PATHS } from '../constants/routePaths.js'

// Opposite of ProtectedRoute — wrap routes that only make sense for a
// logged-OUT visitor (login, register). An already-authenticated user
// hitting one of these is redirected home instead of seeing the form again.
export function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuth()

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.HOME} replace />
  }

  return <Outlet />
}
