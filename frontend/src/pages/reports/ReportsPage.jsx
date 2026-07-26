import { useState } from 'react'
import { FiRefreshCw, FiAlertCircle } from 'react-icons/fi'
import { DateRangeFilter } from '../../components/charts/DateRangeFilter.jsx'
import { RevenueLineChart } from '../../components/charts/RevenueLineChart.jsx'
import { RevenueTrendChart } from '../../components/charts/RevenueTrendChart.jsx'
import { DealsByStageBarChart } from '../../components/charts/DealsByStageBarChart.jsx'
import { WonLostPieChart } from '../../components/charts/WonLostPieChart.jsx'
import { ContactsGrowthAreaChart } from '../../components/charts/ContactsGrowthAreaChart.jsx'
import { TaskStatusDonutChart } from '../../components/charts/TaskStatusDonutChart.jsx'
import { TopSalesExecutivesChart } from '../../components/charts/TopSalesExecutivesChart.jsx'
import { useAnalyticsData } from '../../hooks/useAnalyticsData.js'
import { classNames } from '../../utils/classNames.js'

// Phase 4C's page. Reachable only by Admin/Sales Manager (enforced twice —
// see AppRoutes.jsx's RoleProtectedRoute for the UI-level redirect, and
// analytics.routes.js's authorizeRoles for the real, backend-enforced
// gate). Owns the one piece of state every chart needs: the active date
// filter, passed straight into useAnalyticsData so changing it re-fetches
// everything (item 19).
export function ReportsPage() {
  const [filter, setFilter] = useState({})
  const { monthlyRevenue, revenueTrend, dealsByStage, dealsWonVsLost, contactsGrowth, tasksStatus, topSalesExecutives, isLoading, error, refetch } =
    useAnalyticsData(filter)

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger-500/20 bg-danger-500/5 px-4 py-3 text-sm text-danger-600">
          <span className="flex items-center gap-2">
            <FiAlertCircle size={16} />
            {error}
          </span>
          <button
            type="button"
            onClick={refetch}
            className="flex items-center gap-1.5 rounded-lg border border-danger-500/30 px-3 py-1.5 text-xs font-medium hover:bg-danger-500/10"
          >
            <FiRefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-500">Sales performance across your organization.</p>
        </div>
        <button
          type="button"
          onClick={refetch}
          disabled={isLoading}
          aria-label="Refresh analytics"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <FiRefreshCw size={15} className={classNames(isLoading && 'animate-spin')} />
        </button>
      </div>

      <DateRangeFilter value={filter} onChange={setFilter} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RevenueLineChart data={monthlyRevenue} isLoading={isLoading} />
        <RevenueTrendChart data={revenueTrend} isLoading={isLoading} />
        <DealsByStageBarChart data={dealsByStage} isLoading={isLoading} />
        <WonLostPieChart data={dealsWonVsLost} isLoading={isLoading} />
        <ContactsGrowthAreaChart data={contactsGrowth} isLoading={isLoading} />
        <TaskStatusDonutChart data={tasksStatus} isLoading={isLoading} />
        <div className="lg:col-span-2">
          <TopSalesExecutivesChart data={topSalesExecutives} isLoading={isLoading} />
        </div>
      </div>
    </div>
  )
}
