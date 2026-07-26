import { classNames } from '../../utils/classNames.js'
import { formatDate } from '../../utils/formatDate.js'
import { Skeleton } from '../common/Skeleton.jsx'

const PRIORITY_STYLES = {
  high: 'bg-danger-500/10 text-danger-500',
  medium: 'bg-warning-500/10 text-warning-500',
  low: 'bg-success-500/10 text-success-500',
}

// Private to this file — priority badges aren't used anywhere else, so
// this doesn't need to be a separately exported/reusable component.
function PriorityBadge({ priority }) {
  return (
    <span className={classNames('rounded-full px-2 py-0.5 text-xs font-medium capitalize', PRIORITY_STYLES[priority])}>
      {priority}
    </span>
  )
}

// One row in the Upcoming Tasks widget.
export function TaskCard({ name, dueDate, priority, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 p-3">
        <Skeleton className="h-3.5 w-3/4" />
        <Skeleton className="mt-2 h-3 w-20" />
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-3 transition hover:bg-gray-50">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-gray-900">{name}</p>
        <p className="mt-0.5 text-xs text-gray-500">Due {formatDate(dueDate)}</p>
      </div>
      <PriorityBadge priority={priority} />
    </div>
  )
}
