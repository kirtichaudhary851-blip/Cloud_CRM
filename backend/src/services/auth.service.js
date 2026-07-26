import { User } from '../models/User.model.js'
import { ApiError } from '../utils/ApiError.js'
import { generateToken } from '../utils/generateToken.js'
import { hashToken } from '../utils/hashToken.js'
import { USER_STATUS } from '../constants/userStatus.js'
import { env } from '../config/env.js'

// Business logic lives here, not in the controller — reusable outside an
// HTTP request later (e.g. an admin seed script) and keeps auth.controller.js
// a thin pass-through.

export const registerUser = async ({ fullName, email, password, phone }) => {
  const existingUser = await User.findOne({ email })
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists.')
  }

  // Password hashing happens automatically in User.model.js's pre('save')
  // hook — this file never touches bcrypt directly.
  const user = await User.create({ fullName, email, password, phone })
  return user
}

export const loginUser = async ({ email, password }) => {
  // `+password` overrides the schema's `select: false` for this one query
  // only — the only place in the app allowed to load a password hash.
  const user = await User.findOne({ email }).select('+password')

  // Same generic message for "no such email" and "wrong password" — never
  // reveal which one was wrong, that would let an attacker enumerate
  // registered emails.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password.')
  }

  if (user.status === USER_STATUS.INACTIVE) {
    throw ApiError.forbidden('This account has been deactivated. Contact an administrator.')
  }

  const token = generateToken({ userId: user._id, role: user.role })

  return { user, token }
}

// Returns the raw reset URL ONLY in development (so the controller can echo
// it back for local testing without a real mailbox). In production this
// will return undefined once real email sending is wired up — the caller
// must never depend on the return value for anything other than that dev
// convenience.
export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email })

  // Deliberately do NOT throw/return differently when no user is found —
  // the controller sends the exact same success message either way. This
  // stops the endpoint being usable to check which emails are registered.
  if (!user) return undefined

  const rawToken = user.createPasswordResetToken()

  // `validateBeforeSave: false`: this document was loaded without
  // `password` (it's `select: false`), so Mongoose has no value for that
  // required field in memory. A normal `save()` would fail full-document
  // validation for a field we never touched. We only changed the reset
  // token fields, so skipping validation here is safe.
  await user.save({ validateBeforeSave: false })

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`

  // TODO(Phase 4+/email phase): replace this console.log with a real
  // transactional email (e.g. nodemailer) once SMTP credentials exist.
  console.log(`\n[Password Reset] Link for ${user.email}:\n${resetUrl}\n`)

  return env.isDevelopment ? resetUrl : undefined
}

export const resetPassword = async ({ token, password }) => {
  const hashedToken = hashToken(token)

  // passwordResetToken/Expires are `select: false`, but that only affects
  // what comes BACK on the document — you can always filter a query on a
  // field regardless of its `select` setting.
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  })

  if (!user) {
    throw ApiError.badRequest('This password reset link is invalid or has expired. Please request a new one.')
  }

  // Assigning triggers the pre('save') hashPassword hook (isModified check
  // passes since we just set it) — same as registration, no bcrypt call here.
  user.password = password
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()
}

export const changePassword = async ({ userId, currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password')

  if (!user || !(await user.comparePassword(currentPassword))) {
    throw ApiError.unauthorized('Current password is incorrect.')
  }

  user.password = newPassword
  await user.save()
}
