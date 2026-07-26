import { NavLink } from 'react-router-dom'
import { classNames } from '../../utils/classNames.js'
import { showInfo } from '../../utils/toast.js'
import { NAV_ITEMS } from '../../constants/navigation.js'
import { APP_CONFIG } from '../../constants/config.js'
import { useAuth } from '../../context/AuthContext.jsx'

// Left navigation, shared by every logged-in page. `isOpen`/`onClose`
// control the mobile off-canvas state (see DashboardLayout.jsx) — on large
// screens it's always visible regardless of that state (see `lg:` classes).
export function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()
  const linkBaseClasses = 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition'

  // RBAC (Phase 3D): an item with no `roles` is visible to any logged-in
  // role; otherwise the current user's role must be in the list. This is a
  // UI convenience only — see RoleProtectedRoute.jsx for why it can't be
  // trusted as the real security boundary.
  const visibleNavItems = NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(user?.role))

  return (
    <>
      {/* Mobile-only dark backdrop — tapping it closes the sidebar, same as tapping the hamburger again. */}
      {isOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />}

      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-gray-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center px-6">
          <p className="text-lg font-bold text-primary-700">{APP_CONFIG.appName}</p>
        </div>

        <nav className="flex flex-col gap-1 px-3">
          {visibleNavItems.map(({ id, label, icon: Icon, path, isReady }) => {
            if (!isReady) {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => showInfo(`${label} is coming in a later phase.`)}
                  className={classNames(linkBaseClasses, 'text-gray-400 hover:bg-gray-50')}
                >
                  <Icon size={17} />
                  {label}
                </button>
              )
            }

            return (
              <NavLink
                key={id}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  classNames(linkBaseClasses, isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50')
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
