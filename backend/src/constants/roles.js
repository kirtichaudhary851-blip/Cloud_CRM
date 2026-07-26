// Central registry of user roles. The User model, RBAC middleware
// (Phase 3B), and any frontend role checks all read from this file —
// a role name is never typed as a raw string anywhere else.
export const ROLES = {
  ADMIN: 'admin',
  SALES_MANAGER: 'sales_manager',
  SALES_EXECUTIVE: 'sales_executive',
}

export const DEFAULT_ROLE = ROLES.SALES_EXECUTIVE
