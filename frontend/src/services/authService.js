import { axiosInstance } from './axiosInstance.js'

// Every function here returns the already-unwrapped `{ success, message,
// data }` body (see axiosInstance.js's response interceptor). Pages never
// call axios directly — only through functions like these.

export const register = (payload) => axiosInstance.post('/auth/register', payload)

export const login = (payload) => axiosInstance.post('/auth/login', payload)

// Called on app start (if a token survived a refresh) to ask the backend
// who that token belongs to — see AuthContext.jsx's persistent-login effect.
export const getCurrentUser = () => axiosInstance.get('/auth/me')

// Best-effort only — see AuthContext.jsx's logout(), which clears local
// state regardless of whether this request succeeds.
export const logout = () => axiosInstance.post('/auth/logout')

export const forgotPassword = (payload) => axiosInstance.post('/auth/forgot-password', payload)

// `token` comes from the URL (ResetPasswordPage reads it via useParams) —
// the backend hashes it and compares against the stored hash.
export const resetPassword = (token, payload) => axiosInstance.post(`/auth/reset-password/${token}`, payload)

// Requires a valid session (verifyJWT on the backend) — axiosInstance's
// request interceptor already attaches the Bearer token automatically.
export const changePassword = (payload) => axiosInstance.post('/auth/change-password', payload)
