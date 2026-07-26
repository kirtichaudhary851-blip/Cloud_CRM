import { useCallback, useEffect, useState } from 'react'
import { getDashboardSummary, getRecentActivities, getUpcomingTasks } from '../services/dashboardService.js'
import { handleApiError } from '../utils/handleApiError.js'
import { DASHBOARD_REFRESH_EVENT } from '../utils/dashboardEvents.js'

const INITIAL_SUMMARY = { totalContacts: 0, totalCompanies: 0, totalDeals: 0, totalRevenue: 0, pendingTasks: 0 }

// Everything DashboardPage needs: fetches summary + activities + tasks
// together, tracks one shared loading/error state, and exposes `refetch`.
// Kept as a hook (not inline in the page) so the fetch-all-three-in-parallel
// logic and the refresh-event wiring aren't tangled up with JSX.
export function useDashboardData() {
  const [summary, setSummary] = useState(INITIAL_SUMMARY)
  const [activities, setActivities] = useState([])
  const [tasks, setTasks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      // Independent reads — fetched in parallel instead of one after
      // another, same reasoning as dashboard.service.js's Promise.all.
      const [summaryRes, activitiesRes, tasksRes] = await Promise.all([
        getDashboardSummary(),
        getRecentActivities(),
        getUpcomingTasks(),
      ])
      setSummary(summaryRes.data)
      setActivities(activitiesRes.data.activities)
      setTasks(tasksRes.data.tasks)
    } catch (err) {
      // handleApiError both shows a toast AND returns the message — the
      // returned message becomes the inline retry banner (see
      // DashboardPage.jsx), so the failure is visible two ways.
      setError(handleApiError(err, 'Could not load dashboard data.'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  // Extension point for later phases (item 19) — see dashboardEvents.js.
  useEffect(() => {
    window.addEventListener(DASHBOARD_REFRESH_EVENT, fetchAll)
    return () => window.removeEventListener(DASHBOARD_REFRESH_EVENT, fetchAll)
  }, [fetchAll])

  return { summary, activities, tasks, isLoading, error, refetch: fetchAll }
}
