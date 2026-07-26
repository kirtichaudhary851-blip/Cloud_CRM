import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react'
import * as authService from '../services/authService.js'
import { getToken, setToken, clearToken } from '../utils/storage.js'

const AuthContext = createContext(null)

// Holds login state for the whole app. Register does NOT log the user in
// (see authService.register) — only `login` populates `user`/`token`.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(getToken())
  // True only during the initial "is there a leftover token, and is it
  // still valid?" check below. ProtectedRoute/GuestRoute wait for this to
  // finish before deciding whether to redirect, so a page refresh doesn't
  // briefly flash to /login before we've confirmed the token is invalid.
  const [isInitializing, setIsInitializing] = useState(true)

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials)
    const { user: loggedInUser, token: issuedToken } = response.data

    setToken(issuedToken)
    setTokenState(issuedToken)
    setUser(loggedInUser)

    return loggedInUser
  }, [])

  const logout = useCallback(async () => {
    try {
      // Best-effort: the backend endpoint doesn't invalidate anything (see
      // Phase 3C notes on stateless JWTs), and logout must succeed locally
      // even if this request fails — e.g. the token already expired.
      await authService.logout()
    } catch {
      // Intentionally ignored.
    }
    clearToken()
    setTokenState(null)
    setUser(null)
  }, [])

  // Clears local state WITHOUT calling the backend again — used when the
  // axios interceptor already saw a 401 and removed the token itself (see
  // axiosInstance.js's 'auth:session-expired' event).
  const clearSession = useCallback(() => {
    setTokenState(null)
    setUser(null)
  }, [])

  useEffect(() => {
    window.addEventListener('auth:session-expired', clearSession)
    return () => window.removeEventListener('auth:session-expired', clearSession)
  }, [clearSession])

  // Persistent login: runs once, on first mount. A token surviving a page
  // refresh doesn't mean it's still valid, so we ask the backend instead of
  // trusting it blindly.
  useEffect(() => {
    const existingToken = getToken()

    if (!existingToken) {
      setIsInitializing(false)
      return
    }

    authService
      .getCurrentUser()
      .then((response) => setUser(response.data.user))
      .catch(() => {
        // Expired/invalid — the response interceptor already cleared
        // localStorage; keep this state in sync with that.
        setTokenState(null)
        setUser(null)
      })
      .finally(() => setIsInitializing(false))
  }, [])

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token), isInitializing, login, logout }),
    [user, token, isInitializing, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Usage: const { user, isAuthenticated, isInitializing, login, logout } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
