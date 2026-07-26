import { FiUserPlus, FiBriefcase, FiTrendingUp, FiCheckSquare, FiRefreshCw, FiAlertCircle } from 'react-icons/fi'
import { DashboardCard } from '../../components/dashboard/DashboardCard.jsx'
import { SectionTitle } from '../../components/dashboard/SectionTitle.jsx'
import { ActivityTimelineItem } from '../../components/common/ActivityTimelineItem.jsx'
import { TaskCard } from '../../components/dashboard/TaskCard.jsx'
import { QuickActionButton } from '../../components/dashboard/QuickActionButton.jsx'
import { useDashboardData } from '../../hooks/useDashboardData.js'
import { KPI_CONFIG } from '../../constants/dashboardData.js'
import { ACTIVITY_DISPLAY, DEFAULT_ACTIVITY_DISPLAY } from '../../constants/activityDisplay.js'
import { formatCurrency, formatNumber } from '../../utils/formatNumber.js'
import { showInfo } from '../../utils/toast.js'
import { classNames } from '../../utils/classNames.js'

// Forms don't exist yet (Contacts/Deals modules are later phases) — each
// action just confirms the click landed, same as Phase 4A.
const QUICK_ACTIONS = [
  { id: 'add-contact', label: 'Add Contact', icon: FiUserPlus },
  { id: 'add-company', label: 'Add Company', icon: FiBriefcase },
  { id: 'create-deal', label: 'Create Deal', icon: FiTrendingUp },
  { id: 'create-task', label: 'Create Task', icon: FiCheckSquare },
]

export function DashboardPage() {
  const { summary, activities, tasks, isLoading, error, refetch } = useDashboardData()

  // Merge the static per-card config (icon/label/tone) with the live
  // number for that card's `id` from GET /dashboard/summary.
  const kpiCards = KPI_CONFIG.map((config) => ({
    ...config,
    value: config.format === 'currency' ? formatCurrency(summary[config.id]) : formatNumber(summary[config.id]),
  }))

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger-500/20 bg-danger-500/5 px-4 py-3 text-sm text-danger-600">
          <span className="flex items-center gap-2">
            <FiAlertCircle size={16} />
            {error}
          </span>
          <button
            type="button"
            onClick={refetch}
            className="flex items-center gap-1.5 rounded-lg border border-danger-500/30 px-3 py-1.5 text-xs font-medium hover:bg-danger-500/10"
          >
            <FiRefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Overview</h1>
          <p className="text-sm text-gray-500">A live snapshot of your CRM.</p>
        </div>
        <button
          type="button"
          onClick={refetch}
          disabled={isLoading}
          aria-label="Refresh dashboard"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <FiRefreshCw size={15} className={classNames(isLoading && 'animate-spin')} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {(isLoading ? Array.from({ length: 5 }) : kpiCards).map((card, index) => (
          <DashboardCard key={card?.id ?? index} isLoading={isLoading} {...card} />
        ))}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <SectionTitle title="Quick Actions" subtitle="Jump straight into your most common tasks." />
        <div className="flex flex-col gap-3 sm:flex-row">
          {QUICK_ACTIONS.map(({ id, label, icon }) => (
            <QuickActionButton
              key={id}
              icon={icon}
              label={label}
              onClick={() => showInfo(`${label} is coming in a later phase.`)}
            />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2">
          <SectionTitle title="Recent Activities" subtitle="What's happened across your CRM lately." />

          {!isLoading && activities.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">No recent activity yet.</p>
          ) : (
            <div className="flex flex-col">
              {(isLoading ? Array.from({ length: 4 }) : activities).map((activity, index, all) => {
                const display = activity ? (ACTIVITY_DISPLAY[activity.type] ?? DEFAULT_ACTIVITY_DISPLAY) : {}

                return (
                  <ActivityTimelineItem
                    key={activity?._id ?? index}
                    isLoading={isLoading}
                    isLast={index === all.length - 1}
                    icon={display.icon}
                    tone={display.tone}
                    title={display.title}
                    description={activity?.message}
                    timestamp={activity?.createdAt}
                  />
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <SectionTitle title="Upcoming Tasks" subtitle="Due soon, ordered by date." />

          {!isLoading && tasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">No upcoming tasks. You&apos;re all caught up!</p>
          ) : (
            <div className="flex flex-col gap-3">
              {(isLoading ? Array.from({ length: 4 }) : tasks).map((task, index) => (
                <TaskCard
                  key={task?._id ?? index}
                  isLoading={isLoading}
                  name={task?.title}
                  dueDate={task?.dueDate}
                  priority={task?.priority}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
