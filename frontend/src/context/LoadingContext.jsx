import { createContext, useContext, useMemo, useState, useCallback } from 'react'

const LoadingContext = createContext(null)

// Tracks how many things are "in flight" (a counter, not a boolean) so
// two concurrent API calls don't have the second one finishing early and
// incorrectly turning the loader off while the first is still pending.
export function LoadingProvider({ children }) {
  const [count, setCount] = useState(0)

  const startLoading = useCallback(() => setCount((c) => c + 1), [])
  const stopLoading = useCallback(() => setCount((c) => Math.max(0, c - 1)), [])

  const value = useMemo(
    () => ({ isLoading: count > 0, startLoading, stopLoading }),
    [count, startLoading, stopLoading],
  )

  return <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
}

// Usage: const { isLoading, startLoading, stopLoading } = useLoading()
export function useLoading() {
  const context = useContext(LoadingContext)
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider')
  }
  return context
}
