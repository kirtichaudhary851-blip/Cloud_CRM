import { useEffect } from 'react'
import { FiX } from 'react-icons/fi'

// Generic modal shell: dark backdrop + centered panel. Two ways to close —
// pressing Escape, or clicking the backdrop itself (clicking INSIDE the
// panel must not close it, which is why the panel has its own onClick that
// stops the event from bubbling up to the backdrop's onClick).
//
// Not built on useClickOutside (the hook ProfileDropdown/FilterButton use) —
// that hook is for a small popover anchored to a trigger button, where
// "outside" means "anywhere else on the page." A modal already owns a
// full-screen backdrop that IS the "outside" target, so a plain onClick on
// that backdrop is simpler and needs no ref/effect wiring.
export function Modal({ isOpen, onClose, title, children }) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  )
}
