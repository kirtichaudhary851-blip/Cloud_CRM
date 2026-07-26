import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { getDashboardSummary, getRecentActivities, getUpcomingTasks } from '../services/dashboard.service.js'

// Controllers only: read the request, call a service, send a response —
// same split as auth.controller.js. req.user comes from verifyJWT, which
// runs before every route in dashboard.routes.js.

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.user)
  new ApiResponse(HTTP_STATUS.OK, summary, 'Dashboard summary fetched successfully.').send(res)
})

export const getActivities = asyncHandler(async (req, res) => {
  const activities = await getRecentActivities(req.user, req.query.limit)
  new ApiResponse(HTTP_STATUS.OK, { activities }, 'Recent activities fetched successfully.').send(res)
})

export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await getUpcomingTasks(req.user, req.query.limit)
  new ApiResponse(HTTP_STATUS.OK, { tasks }, 'Upcoming tasks fetched successfully.').send(res)
})
