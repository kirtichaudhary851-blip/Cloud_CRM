import { useRef, useState } from 'react'
import { FiChevronDown, FiCheck } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'

// Phase 5C (Part 3): value is "<field>-<order>", where <field> matches
// exactly one of contact.service.js's SORTABLE_FIELDS keys — that's the
// whole contract between this dropdown and the backend's sort whitelist,
// no extra translation layer needed on either side.
const SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'createdAt-desc', label: 'Newest created' },
  { value: 'createdAt-asc', label: 'Oldest created' },
  { value: 'updatedAt-desc', label: 'Recently updated' },
  { value: 'updatedAt-asc', label: 'Least recently updated' },
  { value: 'company-asc', label: 'Company (A–Z)' },
  { value: 'company-desc', label: 'Company (Z–A)' },
  { value: 'status-asc', label: 'Status (A–Z)' },
  { value: 'status-desc', label: 'Status (Z–A)' },
]

// Single-select dropdown (pick one sort order) — same toggle + click-
// outside-to-close pattern as FilterButton.jsx, but picking an option
// closes the panel immediately instead of staying open for more checks.
export function SortDropdown({ value, onChange }) {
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
