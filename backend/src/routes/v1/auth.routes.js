import { Router } from 'express'
import {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
} from '../../controllers/auth.controller.js'
import { validate } from '../../middlewares/validate.middleware.js'
import {
  validateRegisterInput,
  validateLoginInput,
  validateForgotPasswordInput,
  validateResetPasswordInput,
  validateChangePasswordInput,
} from '../../validations/auth.validation.js'
import { authRateLimiter } from '../../middlewares/authRateLimiter.middleware.js'
import { verifyJWT } from '../../middlewares/auth.middleware.js'

const router = Router()

// authRateLimiter is scoped to just register/login — the credential-guessing
// endpoints worth brute-force protection. /me and /logout are called on
// every page load/logout for an already-authenticated user and shouldn't
// share that budget (see Phase 3C notes).
router.post('/register', authRateLimiter, validate(validateRegisterInput), register)
router.post('/login', authRateLimiter, validate(validateLoginInput), login)

// Same rate limiter reused here — forgot/reset-password are exactly the
// kind of endpoint someone could hammer to spam emails or brute-force
// guess a reset token, so they deserve the same tight budget as login.
router.post('/forgot-password', authRateLimiter, validate(validateForgotPasswordInput), forgotPassword)
router.post('/reset-password/:token', authRateLimiter, validate(validateResetPasswordInput), resetPassword)

// Protected routes: verifyJWT runs first and attaches req.user, or throws
// a 401 before the controller ever runs.
router.get('/me', verifyJWT, getMe)
router.post('/logout', verifyJWT, logout)
router.post('/change-password', verifyJWT, validate(validateChangePasswordInput), changePassword)

export default router
