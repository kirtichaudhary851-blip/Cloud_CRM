import { ApiError } from '../utils/ApiError.js'
import { MESSAGES } from '../constants/messages.js'

// Generic wrapper: takes a validation function (e.g. validateRegisterInput)
// and turns it into Express middleware. Runs BEFORE the controller, so an
// invalid request never reaches business logic. Usage:
//   router.post('/register', validate(validateRegisterInput), register)
export const validate = (validationFn) => (req, res, next) => {
  const errors = validationFn(req.body)

  if (errors.length > 0) {
    return next(ApiError.badRequest(MESSAGES.VALIDATION_FAILED, errors))
  }

  next()
}
