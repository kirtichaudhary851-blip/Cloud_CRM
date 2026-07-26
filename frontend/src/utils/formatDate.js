// Pure date-formatting helpers used across every module (contacts, deals,
// tasks, ...). Centralized so the whole app displays dates consistently.
export const formatDate = (date, options = { day: '2-digit', month: 'short', year: 'numeric' }) => {
  if (!date) return ''
  return new Intl.DateTimeFormat('en-US', options).format(new Date(date))
}

export const formatDateTime = (date) =>
  formatDate(date, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const timeAgo = (date) => {
  if (!date) return ''
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const ranges = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]

  for (const [unit, secondsInUnit] of ranges) {
    const value = Math.floor(seconds / secondsInUnit)
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`
  }

  return 'just now'
}
