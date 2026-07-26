// Generic, framework-free validators. Pure functions only — no Express,
// no Mongoose. Feature-specific schemas (e.g. contact.validation.js) will
// compose these building blocks in later phases.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0

export const isValidEmail = (value) => isNonEmptyString(value) && EMAIL_REGEX.test(value.trim())

export const isValidPhone = (value) => isNonEmptyString(value) && /^[+]?[\d\s-]{7,15}$/.test(value.trim())

export const isMinLength = (value, min) => isNonEmptyString(value) && value.trim().length >= min

export const isMaxLength = (value, max) => typeof value === 'string' && value.trim().length <= max

export const isValidObjectId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
