// Thin wrapper around localStorage. Nothing else in the app should call
// `localStorage` directly — going through here means the storage key and
// (de)serialization logic exist in exactly one place.
const TOKEN_KEY = 'crm_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)

export const clearToken = () => localStorage.removeItem(TOKEN_KEY)
