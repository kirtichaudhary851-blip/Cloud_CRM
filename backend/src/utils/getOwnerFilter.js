import { ROLES } from '../constants/roles.js'

// Data-level RBAC, shared by dashboard.service.js and analytics.service.js.
// A Sales Executive only ever sees records they own; Admin and Sales Manager
// see the whole organization. There's no team/hierarchy model yet (User has
// no "reportsTo" or "team" field), so Sales Manager currently gets the same
// org-wide view as Admin — once a team structure exists, this is the one
// place that needs to change to narrow a Manager down to "their team".
export const getOwnerFilter = (user) => (user.role === ROLES.SALES_EXECUTIVE ? { owner: user._id } : {})
