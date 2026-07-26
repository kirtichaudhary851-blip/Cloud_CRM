import { useRef, useState } from 'react'
import { FiFilter, FiX } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { classNames } from '../../utils/classNames.js'
import { CONTACT_STATUS, CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'
import { LEAD_SOURCES } from '../../constants/leadSource.js'

// One checkbox group, reused for Status/Lead Source/Assigned Executive/Tags
// below — pulled out instead of copy-pasting the same markup four times
// with different data.
function CheckboxGroup({ label, options, selected, onChange }) {
  const toggleValue = (value) => {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  }

  if (options.length === 0) return null

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => toggleValue(option.value)}
              className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  )
}

// Part 2: Advanced Filters, all combinable at once. A single trigger
// button (badge shows the total active filter count, same visual language
// as FilterButton.jsx) opens a panel with every filter field together —
// simpler for the user than six separate dropdown buttons crowding the
// toolbar. Every change applies immediately (no separate "Apply" step),
// matching how SearchBar/SortDropdown/FilterButton already behave
// elsewhere in this app.
export function ContactsFilterPanel({ filters, onChange, assignableUsers, availableTags }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false))

  const activeCount =
    filters.status.length +
    filters.leadSource.length +
    filters.owner.length +
    filters.tags.length +
    (filters.company ? 1 : 0) +
    (filters.dateFrom ? 1 : 0) +
    (filters.dateTo ? 1 : 0)

  const clearAll = () =>
    onChange({ status: [], leadSource: [], owner: [], tags: [], company: '', dateFrom: '', dateTo: '' })

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={classNames(
          'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition',
          activeCount > 0 ? 'border-primary-300 bg-primary-50 text-primary-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50',
        )}
      >
        <FiFilter size={14} />
        Filters
        {activeCount > 0 && (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] font-semibold text-white">
            {activeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 z-20 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Filters</p>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="flex items-center gap-1 text-xs text-gray-500 hover:text-danger-600">
                <FiX size={12} />
                Clear all
              </button>
            )}
          </div>

          <div className="mt-3 flex max-h-96 flex-col gap-4 overflow-y-auto">
            <CheckboxGroup
              label="Status"
              options={Object.values(CONTACT_STATUS).map((status) => ({ value: status, label: CONTACT_STATUS_DISPLAY[status].label }))}
              selected={filters.status}
              onChange={(status) => onChange({ ...filters, status })}
            />

            <CheckboxGroup
              label="Lead Source"
              options={LEAD_SOURCES.map((source) => ({ value: source, label: source }))}
              selected={filters.leadSource}
              onChange={(leadSource) => onChange({ ...filters, leadSource })}
            />

            <CheckboxGroup
              label="Assigned Sales Executive"
              options={assignableUsers.map((user) => ({ value: user._id, label: user.fullName }))}
              selected={filters.owner}
              onChange={(owner) => onChange({ ...filters, owner })}
            />

            <CheckboxGroup
              label="Tags"
              options={availableTags.map((tag) => ({ value: tag, label: tag }))}
              selected={filters.tags}
              onChange={(tags) => onChange({ ...filters, tags })}
            />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Company</p>
              <input
                type="text"
                value={filters.company}
                onChange={(event) => onChange({ ...filters, company: event.target.value })}
                placeholder="Filter by company..."
                className="mt-2 w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Date Created</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(event) => onChange({ ...filters, dateFrom: event.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
                <span className="text-xs text-gray-400">to</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(event) => onChange({ ...filters, dateTo: event.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
