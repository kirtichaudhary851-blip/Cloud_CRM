import { getInitials } from '../../utils/getInitials.js'
import { classNames } from '../../utils/classNames.js'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
}

// Circular initials badge — the same visual ProfileDropdown.jsx already
// draws inline for the logged-in user, pulled out into a reusable component
// now that Contacts needs it in three places (table row, mobile card,
// details page header) with different sizes.
export function Avatar({ name, size = 'md', className = '' }) {
  return (
    <span
      className={classNames(
        'flex shrink-0 items-center justify-center rounded-full bg-primary-600 font-semibold text-white',
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
