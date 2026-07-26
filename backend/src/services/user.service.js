import { User } from '../models/User.model.js'
import { ApiError } from '../utils/ApiError.js'
import { getPagination, buildPaginationMeta } from '../utils/pagination.js'
import { isValidObjectId } from '../validations/validators.js'
import { USER_STATUS } from '../constants/userStatus.js'

// Admin-only "User Management" (Phase 3D RBAC example). Business logic
// lives here, controller stays a thin pass-through — same split as
// auth.service.js/auth.controller.js.

export const getAllUsers = async (query) => {
  const { page, limit, skip } = getPagination(query)

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(),
  ])

  return { users, meta: buildPaginationMeta({ page, limit, total }) }
}

const findUserOrThrow = async (userId) => {
  if (!isValidObjectId(userId)) {
    throw ApiError.badRequest('Invalid user id.')
  }

  const user = await User.findById(userId)
  if (!user) {
    throw ApiError.notFound('User not found.')
  }

  return user
}

export const updateUserRole = async ({ targetUserId, role }) => {
  const user = await findUserOrThrow(targetUserId)
  user.role = role
  await user.save()
  return user
}

export const updateUserStatus = async ({ actingUserId, targetUserId, status }) => {
  // Common beginner mistake this guards against: an Admin deactivating
  // their OWN account and locking themselves out with no other Admin left
  // to undo it.
  if (String(actingUserId) === String(targetUserId) && status === USER_STATUS.INACTIVE) {
    throw ApiError.badRequest('You cannot deactivate your own account.')
  }

  const user = await findUserOrThrow(targetUserId)
  user.status = status
  await user.save()
  return user
}
