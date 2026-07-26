import { isNonEmptyString, isMinLength, isMaxLength } from './validators.js'

export const validateNoteInput = (body = {}) => {
  const errors = []

  if (!isNonEmptyString(body.content) || !isMinLength(body.content, 1) || !isMaxLength(body.content, 2000)) {
    errors.push({ field: 'content', message: 'Note content is required and cannot exceed 2000 characters.' })
  }

  return errors
}
