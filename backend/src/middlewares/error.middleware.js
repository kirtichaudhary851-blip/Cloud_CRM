import { ApiError } from '../utils/ApiError.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { MESSAGES } from '../constants/messages.js'
import { env } from '../config/env.js'

// The single place in the whole backend allowed to shape an error
// response. Every controller/service just `throw`s (ideally an ApiError)
// and lets this middleware format it consistently. Must be registered
// LAST in app.js, after every route and after `notFound`.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const isApiError = err instanceof ApiError
  const statusCode = isApiError ? err.statusCode : HTTP_STATUS.INTERNAL_SERVER_ERROR
  const message = isApiError ? err.message : MESSAGES.SERVER_ERROR

  if (!isApiError) {
    console.error(err)
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      code: isApiError ? err.name : 'INTERNAL_SERVER_ERROR',
      details: isApiError ? err.errors : null,
      // Stack traces are a debugging aid only — never leak them in production.
      stack: env.isDevelopment ? err.stack : undefined,
    },
  })
}
