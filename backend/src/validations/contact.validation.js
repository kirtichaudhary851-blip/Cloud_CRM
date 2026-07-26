import { isNonEmptyString, isValidEmail, isValidPhone, isMinLength, isValidObjectId } from './validators.js'
import { CONTACT_STATUS } from '../constants/contactStatus.js'
import { LEAD_SOURCES } from '../constants/leadSource.js'

// Same shape as auth.validation.js/user.validation.js: takes req.body,
// returns an array of field errors (empty array = valid).

const validateSharedFields = (body, errors) => {
  // leadSource/status/owner are all optional on input (defaults exist on
  // the schema), but IF the client sends one, it must be a real value —
  // never trust an enum-looking string without checking it against the
  // actual enum.
  if (body.leadSource !== undefined && body.leadSource !== '' && !LEAD_SOURCES.includes(body.leadSource)) {
    errors.push({ field: 'leadSource', message: `Lead source must be one of: ${LEAD_SOURCES.join(', ')}.` })
  }

  if (body.status !== undefined && !Object.values(CONTACT_STATUS).includes(body.status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${Object.values(CONTACT_STATUS).join(', ')}.` })
  }

  if (body.owner !== undefined && body.owner !== '' && !isValidObjectId(body.owner)) {
    errors.push({ field: 'owner', message: 'Owner must be a valid user id.' })
  }

  if (body.phone && !isValidPhone(body.phone)) {
    errors.push({ field: 'phone', message: 'Please provide a valid phone number.' })
  }
}

export const validateCreateContactInput = (body = {}) => {
  const errors = []
  const { firstName, lastName, email } = body

  if (!isNonEmptyString(firstName) || !isMinLength(firstName, 2)) {
    errors.push({ field: 'firstName', message: 'First name must be at least 2 characters.' })
  }

  if (!isNonEmptyString(lastName) || !isMinLength(lastName, 2)) {
    errors.push({ field: 'lastName', message: 'Last name must be at least 2 characters.' })
  }

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' })
  }

  validateSharedFields(body, errors)

  return errors
}

// A non-empty array of non-empty, trimmed strings — used by both the
// single-contact tag endpoint and every bulk endpoint below.
const isValidStringArray = (value) => Array.isArray(value) && value.length > 0 && value.every(isNonEmptyString)

export const validateTagsInput = (body = {}) => {
  const errors = []

  if (!isValidStringArray(body.tags)) {
    errors.push({ field: 'tags', message: 'Provide at least one tag.' })
  }

  return errors
}

const validateIdsInput = (body, errors) => {
  if (!Array.isArray(body.ids) || body.ids.length === 0 || !body.ids.every(isValidObjectId)) {
    errors.push({ field: 'ids', message: 'Provide at least one valid contact id.' })
  }
}

export const validateBulkDeleteInput = (body = {}) => {
  const errors = []
  validateIdsInput(body, errors)
  return errors
}

export const validateBulkAssignOwnerInput = (body = {}) => {
  const errors = []
  validateIdsInput(body, errors)

  if (!isValidObjectId(body.ownerId)) {
    errors.push({ field: 'ownerId', message: 'A valid sales executive id is required.' })
  }

  return errors
}

export const validateBulkUpdateStatusInput = (body = {}) => {
  const errors = []
  validateIdsInput(body, errors)

  if (!Object.values(CONTACT_STATUS).includes(body.status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${Object.values(CONTACT_STATUS).join(', ')}.` })
  }

  return errors
}

export const validateBulkAddTagsInput = (body = {}) => {
  const errors = []
  validateIdsInput(body, errors)

  if (!isValidStringArray(body.tags)) {
    errors.push({ field: 'tags', message: 'Provide at least one tag.' })
  }

  return errors
}

export const validateUpdateContactInput = (body = {}) => {
  const errors = []

  // Unlike create, firstName/lastName/email are only checked when present —
  // this validator also guards a PATCH-style partial update, not just the
  // full-object PUT the current form always sends.
  if (body.firstName !== undefined && (!isNonEmptyString(body.firstName) || !isMinLength(body.firstName, 2))) {
    errors.push({ field: 'firstName', message: 'First name must be at least 2 characters.' })
  }

  if (body.lastName !== undefined && (!isNonEmptyString(body.lastName) || !isMinLength(body.lastName, 2))) {
    errors.push({ field: 'lastName', message: 'Last name must be at least 2 characters.' })
  }

  if (body.email !== undefined && !isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'A valid email address is required.' })
  }

  validateSharedFields(body, errors)

  return errors
}
