import { Spinner } from './Spinner.jsx'
import { classNames } from '../../utils/classNames.js'

// Shared button — `isLoading` disables it and swaps in a spinner so a
// double-click can't fire the same form submit twice.
export function Button({ children, isLoading = false, variant = 'primary', className = '', disabled, ...props }) {
  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
  }

  return (
    <button
      className={classNames(
        'flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Spinner size="sm" tone="white" />}
      {children}
    </button>
  )
}
