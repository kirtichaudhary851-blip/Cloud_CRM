import { useRef, useState } from 'react'
import { FiChevronDown, FiCheck } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'

// value is "<field>-<order>" — CompaniesListPage.jsx splits on the dash and
// feeds both halves into its own client-side sort (Phase 6A has no backend
// sort whitelist to match, unlike Contacts' SortDropdown.jsx).
const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'createdAt-desc', label: 'Newest created' },
  { value: 'createdAt-asc', label: 'Oldest created' },
  { value: 'totalDeals-desc', label: 'Most deals' },
  { value: 'totalContacts-desc', label: 'Most contacts' },
]

// Single-select dropdown — same toggle + click-outside-to-close pattern as
// contacts/SortDropdown.jsx, just with Companies-relevant fields.
export function CompanySortDropdown({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false))

  const activeLabel = SORT_OPTIONS.find((option) => option.value === value)?.label

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
      >
        Sort: {activeLabel}
        <FiChevronDown size={14} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
            >
              {option.label}
              {option.value === value && <FiCheck size={14} className="text-primary-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
