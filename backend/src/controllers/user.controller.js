import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { getAllUsers, updateUserRole, updateUserStatus } from '../services/user.service.js'

export const listUsers = asyncHandler(async (req, res) => {
  const { users, meta } = await getAllUsers(req.query)
  new ApiResponse(HTTP_STATUS.OK, { users, meta }, 'Users fetched successfully.').send(res)
})

export const changeUserRole = asyncHandler(async (req, res) => {
  const user = await updateUserRole({ targetUserId: req.params.id, role: req.body.role })
  new ApiResponse(HTTP_STATUS.OK, { user }, 'User role updated successfully.').send(res)
})

export const changeUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatus({
    actingUserId: req.user._id,
    targetUserId: req.params.id,
    status: req.body.status,
  })
  new ApiResponse(HTTP_STATUS.OK, { user }, 'User status updated successfully.').send(res)
})
