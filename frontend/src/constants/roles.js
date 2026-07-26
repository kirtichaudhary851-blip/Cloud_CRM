// Mirrors backend/src/constants/roles.js. Frontend and backend are separate
// deployables (can't literally share one file), so keep these two in sync
// by hand whenever a role is added/renamed on the backend.
export const ROLES = {
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_EXECUTIVE: 'sales_executive',
}
