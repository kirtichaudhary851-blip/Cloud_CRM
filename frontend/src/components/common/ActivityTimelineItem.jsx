import { classNames } from '../../utils/classNames.js'
import { timeAgo } from '../../utils/formatDate.js'
import { Skeleton } from './Skeleton.jsx'
import { TONE_STYLES } from '../../constants/toneStyles.js'

// One row in a vertical timeline (icon + connector line + title/description/
// time). Originally lived under components/dashboard/ as ActivityItem.jsx —
// relocated here (Phase 5A) once Contact Details' Activity Timeline needed
// the exact same row: there was nothing Dashboard-specific about it, so it
// belongs under common/ now that two features use it. `isLast` hides the
// connector line below the final item so the timeline doesn't dangle past it.
export function ActivityTimelineItem({
  icon: Icon,
  tone = 'primary',
  title,
  description,
  timestamp,
  isLast = false,
  isLoading = false,
}) {
  if (isLoading) {
    return (
      <div className="flex gap-3 pb-6">
        <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="mt-2 h-3 w-56" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className={classNames('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', TONE_STYLES[tone])}>
          <Icon size={15} />
        </div>
        {!isLast && <div className="mt-1 w-px flex-1 bg-gray-200" />}
      </div>

      <div className={classNames('flex-1', !isLast && 'pb-6')}>
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="mt-0.5 text-sm text-gray-500">{description}</p>
        <p className="mt-1 text-xs text-gray-400">{timeAgo(timestamp)}</p>
      </div>
    </div>
  )
}
