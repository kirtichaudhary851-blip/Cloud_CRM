import { axiosInstance } from './axiosInstance.js'

// Admin-only endpoints (backend enforces this via authorizeRoles — see
// user.routes.js). This file assumes the caller has already checked
// user.role === 'admin' before rendering anything that calls these; the
// backend is the real gate, this is just for a clean UI.

export const getUsers = (params) => axiosInstance.get('/users', { params })

export const updateUserRole = (userId, role) => axiosInstance.patch(`/users/${userId}/role`, { role })

export const updateUserStatus = (userId, status) => axiosInstance.patch(`/users/${userId}/status`, { status })
