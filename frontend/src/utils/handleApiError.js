import { showError } from './toast.js'

// One place that turns "something an API call threw" into a user-facing
// toast. Call this from a catch block instead of writing `toast.error(...)`
// with ad hoc message logic in every page/component.
export const handleApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  const message = error?.message || fallbackMessage
  showError(message)
  return message
}
