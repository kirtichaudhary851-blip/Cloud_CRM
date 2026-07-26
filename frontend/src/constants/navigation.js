import { FiGrid, FiUsers, FiBriefcase, FiTrendingUp, FiCheckSquare, FiSettings, FiBarChart2, FiShield } from 'react-icons/fi'
import { ROUTE_PATHS } from './routePaths.js'
import { ROLES } from './roles.js'

// Sidebar nav config — shared by every logged-in page (DashboardLayout),
// not just the dashboard. `isReady: false` items don't have a real route
// yet; Sidebar.jsx renders those as inert buttons instead of dead links.
// `roles` is optional — omitting it means "visible to every logged-in
// role"; when present, Sidebar.jsx only renders the item for those roles
// (Phase 3D RBAC — see auth.middleware.js's authorizeRoles for the matching
// backend-side enforcement).
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid, path: ROUTE_PATHS.HOME, isReady: true },
  // Phase 5A: Contacts Management UI (UI only — dummy data, no backend yet).
  { id: 'contacts', label: 'Contacts', icon: FiUsers, path: ROUTE_PATHS.CONTACTS, isReady: true },
  // Phase 6A: Companies Management UI (UI only — dummy data, no backend yet).
  { id: 'companies', label: 'Companies', icon: FiBriefcase, path: ROUTE_PATHS.COMPANIES, isReady: true },
  { id: 'deals', label: 'Deals', icon: FiTrendingUp, isReady: false },
  { id: 'tasks', label: 'Tasks', icon: FiCheckSquare, isReady: false },
  // Phase 4C: Dashboard Analytics & Charts — Admin + Sales Manager only.
  {
    id: 'reports',
    label: 'Reports',
    icon: FiBarChart2,
    path: ROUTE_PATHS.REPORTS,
    isReady: true,
    roles: [ROLES.ADMIN, ROLES.SALES_MANAGER],
  },
  // "Only Admin: User Management" RBAC example — a real, working page.
  {
    id: 'admin-users',
    label: 'User Management',
    icon: FiShield,
    path: ROUTE_PATHS.ADMIN_USERS,
    isReady: true,
    roles: [ROLES.ADMIN],
  },
  { id: 'settings', label: 'Settings', icon: FiSettings, isReady: false, roles: [ROLES.ADMIN] },
]
