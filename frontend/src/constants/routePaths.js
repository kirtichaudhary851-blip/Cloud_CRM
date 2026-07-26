// Central registry of route path strings. Components/links reference these
// constants instead of typing raw strings, so a path rename is a one-line
// change here instead of a project-wide find/replace.
// Populated as each phase adds real pages (Phase 3 adds LOGIN/REGISTER, etc).
export const ROUTE_PATHS = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  // `:token` is a React Router URL param — matches the raw token the
  // backend put in the reset-link URL (see auth.service.js's forgotPassword).
  RESET_PASSWORD: '/reset-password/:token',
  CHANGE_PASSWORD: '/change-password',
  ADMIN_USERS: '/admin/users',
  REPORTS: '/reports',
  CONTACTS: '/contacts',
  CONTACT_DETAILS: '/contacts/:id',
  COMPANIES: '/companies',
  COMPANY_DETAILS: '/companies/:id',
}
