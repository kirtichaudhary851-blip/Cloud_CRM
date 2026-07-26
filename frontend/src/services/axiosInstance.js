import axios from 'axios'
import { APP_CONFIG } from '../constants/config.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { getToken, clearToken } from '../utils/storage.js'

// The ONLY axios instance in the app. Every service file (authService.js,
// contactService.js, ... added in later phases) imports this instead of
// calling `axios` directly — that's what makes baseURL, auth headers, and
// error handling consistent everywhere.
export const axiosInstance = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attaches the JWT issued at login (Phase 3B) to
// every request. No-op before login, since no token exists yet.
axiosInstance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — unwraps `response.data` so calling code works
// with the backend's `{ success, message, data }` body directly, and
// normalizes every failure into a plain Error with a readable `.message`.
// Also carries `.details` (the backend's per-field validation errors, if
// any — see error.middleware.js) and `.statusCode`, so forms can show
// field-specific messages instead of only a generic toast.
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === HTTP_STATUS.UNAUTHORIZED) {
      // Session expired/invalid (or no session yet, e.g. a failed login —
      // clearing a token that doesn't exist is a harmless no-op).
      clearToken()
      // This file can't import AuthContext (it isn't a React component),
      // so it notifies via a DOM event instead. AuthContext listens for
      // this and clears its in-memory user/token state to match.
      window.dispatchEvent(new Event('auth:session-expired'))
    }

    const message = error.response?.data?.message || error.message || 'Network error. Please try again.'
    const normalizedError = new Error(message)
    normalizedError.statusCode = error.response?.status
    normalizedError.details = error.response?.data?.error?.details || null

    return Promise.reject(normalizedError)
  },
)
