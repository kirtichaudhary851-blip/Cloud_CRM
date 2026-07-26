import jwt from 'jsonwebtoken'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { User } from '../models/User.model.js'
import { env } from '../config/env.js'
import { USER_STATUS } from '../constants/userStatus.js'

// Gatekeeper for every protected route. Reads the Bearer token, verifies
// it, loads the user it belongs to, and attaches it as `req.user` for the
// controller to use. Any failure throws an ApiError — asyncHandler forwards
// it to error.middleware.js, so this function never has to call res.json
// itself.
export const verifyJWT = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Authentication token is missing. Please log in.')
  }

  const token = authHeader.split(' ')[1]

  let decoded
  try {
    decoded = jwt.verify(token, env.jwtSecret)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Your session has expired. Please log in again.')
    }
    throw ApiError.unauthorized('Invalid authentication token.')
  }

  // The token could be genuine but stale — the user may have been deleted
  // or deactivated after it was issued. A signature check alone can't catch
  // that, so we still hit the database.
  const user = await User.findById(decoded.userId)

  if (!user) {
    throw ApiError.unauthorized('The user for this token no longer exists.')
  }

  if (user.status === USER_STATUS.INACTIVE) {
    throw ApiError.forbidden('This account has been deactivated. Contact an administrator.')
  }

  req.user = user
  next()
})

// Authorization gate, separate from verifyJWT's authentication gate. Always
// used AFTER verifyJWT in a route chain — it reads req.user, it doesn't set
// it. Usage:
//   router.get('/users', verifyJWT, authorizeRoles(ROLES.ADMIN), listUsers)
//   router.get('/reports', verifyJWT, authorizeRoles(ROLES.ADMIN, ROLES.SALES_MANAGER), getReports)
//
// Plain (non-async) function: Express catches synchronous throws in regular
// middleware on its own, so no asyncHandler wrapper is needed here.
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    throw ApiError.forbidden('You do not have permission to perform this action.')
  }

  next()
}
