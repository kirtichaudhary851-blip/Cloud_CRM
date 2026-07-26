import { FiUsers, FiBriefcase, FiTarget, FiDollarSign, FiCheckSquare } from 'react-icons/fi'

// Static display config for the KPI row — icon/label/tone never change,
// only the `value` underneath each `id` does (that part comes from
// GET /dashboard/summary at runtime — see DashboardPage.jsx). Splitting it
// this way means adding a 6th KPI later is a one-line change here, not a
// DashboardPage rewrite.
//
// No `trend` (e.g. "+8.2%") like Phase 4A's dummy version had — a trend
// requires comparing against a PREVIOUS period, which is analytics, and
// this phase explicitly excludes analytics/charts. That's Phase 4C.
export const KPI_CONFIG = [
  { id: 'totalContacts', label: 'Total Contacts', icon: FiUsers, tone: 'primary' },
  { id: 'totalCompanies', label: 'Total Companies', icon: FiBriefcase, tone: 'indigo' },
  { id: 'totalDeals', label: 'Total Deals', icon: FiTarget, tone: 'violet' },
  { id: 'totalRevenue', label: 'Total Revenue', icon: FiDollarSign, tone: 'success', format: 'currency' },
  { id: 'pendingTasks', label: 'Pending Tasks', icon: FiCheckSquare, tone: 'warning' },
]
