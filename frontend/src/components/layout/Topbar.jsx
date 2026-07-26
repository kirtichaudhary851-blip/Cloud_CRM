import { FiMenu } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext.jsx'
import { NotificationBell } from './NotificationBell.jsx'
import { ProfileDropdown } from './ProfileDropdown.jsx'

// Top bar: mobile sidebar toggle, welcome message, notifications, profile.
export function Topbar({ onToggleSidebar }) {
  const { user } = useAuth()
  const firstName = user?.fullName?.split(' ')[0] ?? 'there'

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
        >
          <FiMenu size={18} />
        </button>

        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>
          <p className="text-sm font-semibold text-gray-900">{firstName}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NotificationBell />
        <ProfileDropdown />
      </div>
    </header>
  )
}
