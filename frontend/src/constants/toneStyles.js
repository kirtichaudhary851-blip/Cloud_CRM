// Shared "tone name -> soft background + saturated text" classes for any
// small colored badge/icon-chip in the app. Previously duplicated separately
// inside DashboardCard.jsx and ActivityTimelineItem.jsx — consolidated here
// once StatusBadge.jsx (Phase 5A) needed the exact same lookup a third time.
export const TONE_STYLES = {
  primary: 'bg-primary-50 text-primary-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  violet: 'bg-violet-50 text-violet-600',
  success: 'bg-success-500/10 text-success-500',
  warning: 'bg-warning-500/10 text-warning-500',
  danger: 'bg-danger-500/10 text-danger-500',
  gray: 'bg-gray-100 text-gray-500',
}
