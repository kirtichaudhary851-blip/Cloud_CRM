import { useRef, useState } from 'react'
import { FiFilter, FiCheck } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { classNames } from '../../utils/classNames.js'

// Button that reveals a checklist panel — same toggle + click-outside-to-
// close pattern as ProfileDropdown.jsx (useClickOutside). `options` is
// [{value, label}], `selected` is the array of currently-checked values,
// `onChange` receives the next selected array. Generic (not Contacts-
// specific) — any future list page's "filter by X" can reuse this.
export function FilterButton({ label = 'Filter', options, selected, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false))

  const toggleValue = (value) => {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={classNames(
          'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition',
          selected.length > 0
            ? 'border-primary-300 bg-primary-50 text-primary-700'
            : 'border-gray-300 text-gray-600 hover:bg-gray-50',
        )}
      >
        <FiFilter size={14} />
        {label}
        {selected.length > 0 && (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] font-semibold text-white">
            {selected.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 z-20 mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          {options.map((option) => {
            const isChecked = selected.includes(option.value)
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleValue(option.value)}
                className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                {option.label}
                {isChecked && <FiCheck size={14} className="text-primary-600" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
