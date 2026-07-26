import { FiArrowUp, FiArrowDown } from 'react-icons/fi'
import { classNames } from '../../utils/classNames.js'
import { Skeleton } from '../common/Skeleton.jsx'
import { TONE_STYLES } from '../../constants/toneStyles.js'

// One KPI stat tile (e.g. "Total Contacts"). Purely presentational — the
// page decides what data and tone each card gets; this just renders it.
export function DashboardCard({ icon: Icon, label, value, tone = 'primary', trend, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <Skeleton className="mt-4 h-3 w-24" />
        <Skeleton className="mt-2 h-6 w-16" />
      </div>
    )
  }

  const isTrendUp = trend?.direction === 'up'

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className={classNames('flex h-10 w-10 items-center justify-center rounded-xl', TONE_STYLES[tone])}>
        <Icon size={20} />
      </div>

      <p className="mt-4 text-sm font-medium text-gray-500">{label}</p>

      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="text-2xl font-semibold text-gray-900">{value}</p>

        {trend && (
          <span
            className={classNames(
              'flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium',
              isTrendUp ? 'bg-success-500/10 text-success-500' : 'bg-danger-500/10 text-danger-500',
            )}
          >
            {isTrendUp ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />}
            {trend.value}
          </span>
        )}
      </div>
    </div>
  )
}
