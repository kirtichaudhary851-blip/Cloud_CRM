// Generic, reusable response messages shared across every module.
// Feature-specific messages (e.g. "Contact created") stay in that
// feature's own controller/service — do not centralize business copy here.
export const MESSAGES = {
  SERVER_ERROR: 'Something went wrong. Please try again later.',
  NOT_FOUND: 'The requested resource was not found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  VALIDATION_FAILED: 'Validation failed.',
  ROUTE_NOT_FOUND: 'This route does not exist.',
}
