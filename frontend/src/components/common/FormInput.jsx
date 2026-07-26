import { forwardRef } from 'react'
import { classNames } from '../../utils/classNames.js'

// Labeled input + inline error message, shared by every form (auth today,
// contact/deal forms later). Forwarding the ref lets a page focus the
// first invalid field programmatically if needed.
export const FormInput = forwardRef(function FormInput({ label, id, error, className = '', ...inputProps }, ref) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        className={classNames(
          'rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary-500',
          error ? 'border-danger-500' : 'border-gray-300',
          className,
        )}
        {...inputProps}
      />
      {error && (
        <p role="alert" className="text-xs text-danger-600">
          {error}
        </p>
      )}
    </div>
  )
})
