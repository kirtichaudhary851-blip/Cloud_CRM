// Generic, framework-free field validators for future forms (login,
// register, contact forms, ...). Pure functions returning true/false —
// composing these into a per-form schema happens in the phase that
// actually builds that form.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isRequired = (value) => value !== undefined && value !== null && String(value).trim().length > 0

export const isValidEmail = (value) => EMAIL_REGEX.test(String(value).trim())

export const isValidPhone = (value) => /^[+]?[\d\s-]{7,15}$/.test(String(value).trim())

export const hasMinLength = (value, min) => String(value).trim().length >= min

export const hasMaxLength = (value, max) => String(value).trim().length <= max

export const isStrongPassword = (value) =>
  // At least 8 chars, one letter, one number — matches the rule Phase 3's
  // Register form will need.
  /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(String(value))
