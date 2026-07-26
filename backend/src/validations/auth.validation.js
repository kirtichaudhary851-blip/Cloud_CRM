import { isNonEmptyString, isValidEmail, isValidPhone, isMinLength } from './validators.js'

// Each function takes `req.body` and returns an array of field errors —
// an empty array means "valid". Composed from the generic primitives in
// validators.js instead of a schema library, matching this project's
// existing (dependency-free) validation approach.

export const validateRegisterInput = (body = {}) => {
  const errors = []
  const { fullName, email, password, phone } = body

  if (!isNonEmptyString(fullName) || !isMinLength(fullName, 2)) {
    errors.push({ field: 'fullName', message: 'Full name must be at least 2 characters.' })
  }

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' })
  }

  if (!isMinLength(password, 8)) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' })
  }

  if (phone && !isValidPhone(phone)) {
    errors.push({ field: 'phone', message: 'Please provide a valid phone number.' })
  }

  return errors
}

export const validateLoginInput = (body = {}) => {
  const errors = []
  const { email, password } = body

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' })
  }

  if (!isNonEmptyString(password)) {
    errors.push({ field: 'password', message: 'Password is required.' })
  }

  return errors
}

export const validateForgotPasswordInput = (body = {}) => {
  const errors = []

  if (!isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' })
  }

  return errors
}

export const validateResetPasswordInput = (body = {}) => {
  const errors = []
  const { password, confirmPassword } = body

  if (!isMinLength(password, 8)) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' })
  }

  if (confirmPassword !== password) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' })
  }

  return errors
}

export const validateChangePasswordInput = (body = {}) => {
  const errors = []
  const { currentPassword, newPassword, confirmNewPassword } = body

  if (!isNonEmptyString(currentPassword)) {
    errors.push({ field: 'currentPassword', message: 'Current password is required.' })
  }

  if (!isMinLength(newPassword, 8)) {
    errors.push({ field: 'newPassword', message: 'New password must be at least 8 characters.' })
  }

  if (isNonEmptyString(newPassword) && newPassword === currentPassword) {
    errors.push({ field: 'newPassword', message: 'New password must be different from your current password.' })
  }

  if (confirmNewPassword !== newPassword) {
    errors.push({ field: 'confirmNewPassword', message: 'Passwords do not match.' })
  }

  return errors
}
