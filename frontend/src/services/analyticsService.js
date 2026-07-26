import { axiosInstance } from './axiosInstance.js'

// Same pattern as dashboardService.js — one line per endpoint, all reads
// through the shared axiosInstance (Bearer token + response unwrapping
// already handled there). `filter` is the shape DateRangeFilter.jsx
// produces: { range } for a quick-filter pill, or { startDate, endDate }
// for a custom range, or {} for "no filter" (each endpoint's own default
// window then applies — see analytics.service.js on the backend).
//
// getMonthlyRevenue takes no filter argument on purpose: the backend
// endpoint ignores query params for this one (it's always "last 12
// months"), so there's nothing useful to send.

export const getMonthlyRevenue = () => axiosInstance.get('/analytics/revenue/monthly')

export const getRevenueTrend = (filter) => axiosInstance.get('/analytics/revenue/trend', { params: filter })

export const getDealsByStage = (filter) => axiosInstance.get('/analytics/deals/by-stage', { params: filter })

export const getDealsWonVsLost = (filter) => axiosInstance.get('/analytics/deals/won-lost', { params: filter })

export const getContactsGrowth = (filter) => axiosInstance.get('/analytics/contacts/growth', { params: filter })

export const getTasksStatusSummary = (filter) => axiosInstance.get('/analytics/tasks/status', { params: filter })

export const getTopSalesExecutives = (filter) => axiosInstance.get('/analytics/sales-executives/top', { params: filter })
