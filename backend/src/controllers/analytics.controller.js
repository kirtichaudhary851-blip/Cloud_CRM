import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  getMonthlyRevenue,
  getRevenueTrend,
  getDealsByStage,
  getDealsWonVsLost,
  getContactsGrowth,
  getTasksStatusSummary,
  getTopSalesExecutives,
} from '../services/analytics.service.js'

// Controllers only: read the request, call a service, send a response —
// same split as dashboard.controller.js. req.user comes from verifyJWT,
// req.query carries the optional date filter (?range / ?startDate / ?endDate),
// both wired up in analytics.routes.js before any of these run.

export const monthlyRevenue = asyncHandler(async (req, res) => {
  const data = await getMonthlyRevenue(req.user)
  new ApiResponse(HTTP_STATUS.OK, data, 'Monthly revenue fetched successfully.').send(res)
})

export const revenueTrend = asyncHandler(async (req, res) => {
  const data = await getRevenueTrend(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Revenue trend fetched successfully.').send(res)
})

export const dealsByStage = asyncHandler(async (req, res) => {
  const data = await getDealsByStage(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Deals by stage fetched successfully.').send(res)
})

export const dealsWonVsLost = asyncHandler(async (req, res) => {
  const data = await getDealsWonVsLost(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Deals won vs lost fetched successfully.').send(res)
})

export const contactsGrowth = asyncHandler(async (req, res) => {
  const data = await getContactsGrowth(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Contacts growth fetched successfully.').send(res)
})

export const tasksStatusSummary = asyncHandler(async (req, res) => {
  const data = await getTasksStatusSummary(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Tasks status summary fetched successfully.').send(res)
})

export const topSalesExecutives = asyncHandler(async (req, res) => {
  const data = await getTopSalesExecutives(req.user, req.query)
  new ApiResponse(HTTP_STATUS.OK, data, 'Top sales executives fetched successfully.').send(res)
})
