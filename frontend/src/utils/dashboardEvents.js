// Same pattern as axiosInstance.js's 'auth:session-expired' DOM event: lets
// unrelated parts of the app tell the dashboard "something changed, refetch"
// without a direct import/prop-drilling relationship between them.
//
// Nothing calls triggerDashboardRefresh() yet — there's no Contacts/Deals/
// Tasks CRUD in this phase to call it. It exists now so a later phase's
// "Create Contact" (etc.) form can call it right after a successful save,
// and useDashboardData.js (which already listens for this event) picks up
// the change automatically if the dashboard happens to be mounted.
export const DASHBOARD_REFRESH_EVENT = 'dashboard:refresh'

export const triggerDashboardRefresh = () => window.dispatchEvent(new Event(DASHBOARD_REFRESH_EVENT))
