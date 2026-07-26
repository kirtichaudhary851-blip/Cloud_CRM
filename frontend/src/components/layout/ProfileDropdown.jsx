import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronDown, FiLock, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext.jsx'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { getInitials } from '../../utils/getInitials.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// Avatar + name, opens a small menu. Logout and Change Password are real
// (Change Password added Phase 3D) — full Profile/Settings are still
// placeholders until those pages exist.
export function ProfileDropdown() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  useClickOutside(containerRef, () => setIsOpen(false))

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-gray-100"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
          {getInitials(user?.fullName)}
        </span>
        <span className="hidden text-sm font-medium text-gray-700 sm:block">{user?.fullName ?? 'Account'}</span>
        <FiChevronDown size={14} className="text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          <div className="px-2 py-1.5">
            <p className="truncate text-sm font-medium text-gray-900">{user?.fullName}</p>
            <p className="truncate text-xs text-gray-500">{user?.email}</p>
          </div>
          <div className="my-1 h-px bg-gray-100" />
          <Link
            to={ROUTE_PATHS.CHANGE_PASSWORD}
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
          >
            <FiLock size={15} />
            Change password
          </Link>
          <div className="my-1 h-px bg-gray-100" />
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-danger-500 hover:bg-danger-500/10"
          >
            <FiLogOut size={15} />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
