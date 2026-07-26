import { useEffect } from 'react'

// Calls `onOutsideClick` when a pointer event lands outside `ref`'s element.
// Used to close dropdowns/popovers (NotificationBell, ProfileDropdown) when
// the user clicks anywhere else on the page.
export function useClickOutside(ref, onOutsideClick) {
  useEffect(() => {
    function handlePointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        onOutsideClick()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [ref, onOutsideClick])
}
