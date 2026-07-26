// Pure number-formatting helpers, same "one file, reused everywhere" idea
// as formatDate.js. Used today by the dashboard's KPI cards, and by any
// future module that displays a count or a money amount.
export const formatNumber = (value = 0) => new Intl.NumberFormat('en-US').format(value)

export const formatCurrency = (value = 0) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
