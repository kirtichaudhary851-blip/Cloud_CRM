import { FiX } from 'react-icons/fi'
import { classNames } from '../../utils/classNames.js'
import { QUICK_RANGE_OPTIONS } from '../../constants/analyticsFilters.js'

// Controlled filter bar above the chart grid on ReportsPage — purely
// presentational, same "component renders, page owns the state" split as
// TaskCard/ActivityItem elsewhere in the app. `value` is one of:
//   {}                              -> no filter (each chart's own default window)
//   { range: 'today'|'week'|... }   -> a quick-filter pill is active
//   { startDate, endDate }          -> a custom range is active
// `onChange` receives the next `value` shape — ReportsPage just calls
// setFilter(next) with it, which re-runs useAnalyticsData (item 19).
export function DateRangeFilter({ value, onChange }) {
  const handleQuickRange = (range) => onChange({ range })

  const handleCustomDate = (field) => (event) => {
    // A custom date always wins over a quick-filter pill (the backend's
    // resolveDateRange applies the same "startDate beats range" priority),
    // so picking one clears the other to keep the UI honest about what's
    // actually being applied.
    const { range: _range, ...rest } = value
    onChange({ ...rest, [field]: event.target.value })
  }

  const handleClear = () => onChange({})

  const hasActiveFilter = Boolean(value.range || value.startDate || value.endDate)

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
      {QUICK_RANGE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => handleQuickRange(option.value)}
          className={classNames(
            'rounded-full px-3 py-1.5 text-xs font-medium transition',
            value.range === option.value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
          )}
        >
          {option.label}
        </button>
      ))}

      <div className="mx-1 h-5 w-px bg-gray-200" />

      <label className="flex items-center gap-1.5 text-xs text-gray-500">
        From
        <input
          type="date"
          value={value.startDate || ''}
          onChange={handleCustomDate('startDate')}
          className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-600 focus:border-primary-500 focus:outline-none"
        />
      </label>
      <label className="flex items-center gap-1.5 text-xs text-gray-500">
        To
        <input
          type="date"
          value={value.endDate || ''}
          onChange={handleCustomDate('endDate')}
          className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-600 focus:border-primary-500 focus:outline-none"
        />
      </label>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={handleClear}
          className="ml-auto flex items-center gap-1 text-xs font-medium text-gray-400 hover:text-gray-600"
        >
          <FiX size={13} />
          Clear filter
        </button>
      )}
    </div>
  )
}
