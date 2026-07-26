// Mirrors the backend's QUICK_RANGES (resolveDateRange.js) — kept as
// separate small constants rather than importing across the frontend/
// backend boundary (they're different runtimes/bundles), the same way
// ROLES is duplicated as a constant on both sides of Phase 3D's RBAC.
export const QUICK_RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'year', label: 'This Year' },
]
