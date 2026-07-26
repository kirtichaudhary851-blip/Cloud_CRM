import { HTTP_STATUS } from '../constants/httpStatus.js'
import { MESSAGES } from '../constants/messages.js'

// Catches any request that didn't match a route above it in app.js.
// Must be registered AFTER all real routes and BEFORE errorHandler.
export const notFound = (req, res, next) => {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: MESSAGES.ROUTE_NOT_FOUND,
    error: { code: 'ROUTE_NOT_FOUND', path: req.originalUrl },
  })
}
