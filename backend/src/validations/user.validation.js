import { ROLES } from '../constants/roles.js'
import { USER_STATUS } from '../constants/userStatus.js'

export const validateUpdateRoleInput = (body = {}) => {
  const errors = []

  if (!Object.values(ROLES).includes(body.role)) {
    errors.push({ field: 'role', message: `Role must be one of: ${Object.values(ROLES).join(', ')}.` })
  }

  return errors
}

export const validateUpdateStatusInput = (body = {}) => {
  const errors = []

  if (!Object.values(USER_STATUS).includes(body.status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${Object.values(USER_STATUS).join(', ')}.` })
  }

  return errors
}
