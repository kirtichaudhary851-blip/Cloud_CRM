import { useCallback, useEffect, useState } from 'react'
import {
  getMonthlyRevenue,
  getRevenueTrend,
  getDealsByStage,
  getDealsWonVsLost,
  getContactsGrowth,
  getTasksStatusSummary,
  getTopSalesExecutives,
} from '../services/analyticsService.js'
import { handleApiError } from '../utils/handleApiError.js'
import { DASHBOARD_REFRESH_EVENT } from '../utils/dashboardEvents.js'

const INITIAL_STATE = {
  monthlyRevenue: { chart: [], totalRevenue: 0 },
  revenueTrend: { chart: [], granularity: 'month' },
  dealsByStage: { chart: [] },
  dealsWonVsLost: { chart: [], winRate: 0 },
  contactsGrowth: { chart: [] },
  tasksStatus: { chart: [] },
  topSalesExecutives: { leaderboard: [] },
}

// Same shape as useDashboardData.js: fetch everything the page needs in
// parallel, one shared isLoading/error, expose refetch. Two differences
// from that hook: (1) it takes `filter` (the resolved { range } or
// { startDate, endDate } from DateRangeFilter.jsx) and re-fetches whenever
// it changes — that's what makes the Quick Filters/Date Range Filter
// actually do something (item 17/18/19); (2) it still listens to the
// existing DASHBOARD_REFRESH_EVENT bus rather than inventing a second one.
export function useAnalyticsData(filter) {
  const [data, setData] = useState(INITIAL_STATE)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      // 7 independent reads, fetched together instead of one after another
      // — same reasoning as dashboard.service.js's Promise.all.
      const [
        monthlyRevenueRes,
        revenueTrendRes,
        dealsByStageRes,
        dealsWonVsLostRes,
        contactsGrowthRes,
        tasksStatusRes,
        topSalesExecutivesRes,
      ] = await Promise.all([
        getMonthlyRevenue(),
        getRevenueTrend(filter),
        getDealsByStage(filter),
        getDealsWonVsLost(filter),
        getContactsGrowth(filter),
        getTasksStatusSummary(filter),
        getTopSalesExecutives(filter),
      ])

      setData({
        monthlyRevenue: monthlyRevenueRes.data,
        revenueTrend: revenueTrendRes.data,
        dealsByStage: dealsByStageRes.data,
        dealsWonVsLost: dealsWonVsLostRes.data,
        contactsGrowth: contactsGrowthRes.data,
        tasksStatus: tasksStatusRes.data,
        topSalesExecutives: topSalesExecutivesRes.data,
      })
    } catch (err) {
      setError(handleApiError(err, 'Could not load analytics data.'))
    } finally {
      setIsLoading(false)
    }
  }, [filter])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  useEffect(() => {
    window.addEventListener(DASHBOARD_REFRESH_EVENT, fetchAll)
    return () => window.removeEventListener(DASHBOARD_REFRESH_EVENT, fetchAll)
  }, [fetchAll])

  return { ...data, isLoading, error, refetch: fetchAll }
}
