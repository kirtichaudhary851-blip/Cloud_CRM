import { axiosInstance } from './axiosInstance.js'

// Every dashboard endpoint requires login — axiosInstance's request
// interceptor already attaches the Bearer token to every request (Phase 3B),
// so nothing here needs to touch auth directly. Data scoping by role
// (Admin sees everyone, Sales Executive sees only their own records)
// happens entirely on the backend (dashboard.service.js) — the frontend
// just displays whatever it's given.

export const getDashboardSummary = () => axiosInstance.get('/dashboard/summary')

export const getRecentActivities = (limit) => axiosInstance.get('/dashboard/activities', { params: { limit } })

export const getUpcomingTasks = (limit) => axiosInstance.get('/dashboard/tasks', { params: { limit } })
