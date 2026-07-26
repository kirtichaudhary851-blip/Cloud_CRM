import { Component } from 'react'

// Catches JavaScript errors thrown while rendering the component tree
// below it (React error boundaries only work as class components — there
// is no hook equivalent). Without this, one broken component crashes the
// entire app to a blank white screen.
export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Uncaught render error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="text-center">
              <h1 className="text-2xl font-semibold text-gray-800">Something went wrong</h1>
              <p className="mt-2 text-gray-500">Please refresh the page and try again.</p>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}
