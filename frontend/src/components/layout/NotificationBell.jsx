import { useRef, useState } from 'react'
import { FiBell } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'

// Dummy data — a real notification feed is out of scope for Phase 4A.
const DUMMY_NOTIFICATIONS = [
  { id: 1, message: 'Rajesh Kumar was assigned to you as a new contact.' },
  { id: 2, message: 'Deal "Acme Corp — Website Revamp" is due tomorrow.' },
  { id: 3, message: 'Meeting with Bluewave Pvt Ltd starts in 1 hour.' },
]

// Bell icon + dropdown panel of dummy notifications. UI only.
export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  useClickOutside(containerRef, () => setIsOpen(false))

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
      >
        <FiBell size={19} />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          <p className="px-2 py-1.5 text-sm font-semibold text-gray-900">Notifications</p>
          <div className="mt-1 flex flex-col gap-1">
            {DUMMY_NOTIFICATIONS.map((notification) => (
              <p key={notification.id} className="rounded-lg px-2 py-2 text-sm text-gray-600 hover:bg-gray-50">
                {notification.message}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
