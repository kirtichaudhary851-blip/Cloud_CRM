import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  registerUser,
  loginUser,
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
  changePassword as changePasswordService,
} from '../services/auth.service.js'

// Controllers only: read the request, call a service, send a response.
// No password/token logic here — that all lives in auth.service.js.

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body)
  new ApiResponse(HTTP_STATUS.CREATED, { user }, 'Registration successful. Please log in.').send(res)
})

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body)
  new ApiResponse(HTTP_STATUS.OK, { user, token }, 'Login successful.').send(res)
})

// verifyJWT (auth.middleware.js) already ran before this and attached the
// authenticated user to req.user — nothing left to do but return it.
export const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(HTTP_STATUS.OK, { user: req.user }, 'Current user fetched successfully.').send(res)
})

// Stateless JWTs can't be revoked server-side (see Phase 3C notes) — the
// real logout is the client deleting its stored token. This endpoint only
// confirms the request was authenticated; it exists as the extension point
// for a future token-blacklist/refresh-token strategy, not because it
// invalidates anything today.
export const logout = asyncHandler(async (req, res) => {
  new ApiResponse(HTTP_STATUS.OK, null, 'Logged out successfully.').send(res)
})

// Same success message whether or not the email is registered — see
// auth.service.js's forgotPassword for why. `devResetUrl` is `undefined` in
// production, so `data` is `null` there and nothing extra leaks.
export const forgotPassword = asyncHandler(async (req, res) => {
  const devResetUrl = await forgotPasswordService(req.body)

  new ApiResponse(
    HTTP_STATUS.OK,
    devResetUrl ? { resetUrl: devResetUrl } : null,
    'If an account with that email exists, a password reset link has been sent.',
  ).send(res)
})

export const resetPassword = asyncHandler(async (req, res) => {
  await resetPasswordService({ token: req.params.token, password: req.body.password })
  new ApiResponse(HTTP_STATUS.OK, null, 'Your password has been reset successfully. Please log in.').send(res)
})

// verifyJWT already ran (see auth.routes.js), so req.user is the
// authenticated user — no token/email needed for this one.
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  await changePasswordService({ userId: req.user._id, currentPassword, newPassword })
  new ApiResponse(HTTP_STATUS.OK, null, 'Your password has been changed successfully.').send(res)
})
