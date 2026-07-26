import { classNames } from '../../utils/classNames.js'

// Generic spinner — used for both inline (button) and full-page loading.
export function Spinner({ size = 'md', tone = 'primary', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  }

  const tones = {
    primary: 'border-gray-200 border-t-primary-600',
    // For spinners sitting on top of a solid-color background, e.g. a
    // primary-colored button's loading state.
    white: 'border-white/30 border-t-white',
  }

  return (
    <div
      role="status"
      aria-label="Loading"
      className={classNames('animate-spin rounded-full', sizes[size], tones[tone], className)}
    />
  )
}
