// Turns a request's date-filter query params into real Date objects an
// aggregation pipeline can $match against. Every analytics endpoint accepts
// the same two ways to filter by date (item 17/18 — Date Range Filter +
// Quick Filters), so this logic lives in one place instead of being
// re-written per endpoint:
//
//   ?range=today | week | month | year         (quick filter)
//   ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD    (custom range, wins if present)
//
// If neither is given, the caller decides what "no filter" means for that
// particular chart via `defaultMonthsBack` / `defaultDays` — e.g. Deals by
// Stage defaults to all-time, but Revenue Trend defaults to the last 30 days.
export const QUICK_RANGES = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)
const endOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)

// Week starts Monday, not Sunday — matches how most CRM/sales reporting
// weeks are drawn. getDay() is 0=Sunday..6=Saturday, so Sunday needs a
// special-cased 6-day rewind instead of the usual (day - 1).
const startOfWeek = (date) => {
  const d = startOfDay(date)
  const day = d.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diffToMonday)
  return d
}

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
const startOfYear = (date) => new Date(date.getFullYear(), 0, 1, 0, 0, 0, 0)

export function resolveDateRange(query = {}, { defaultMonthsBack, defaultDays } = {}) {
  const { range, startDate, endDate } = query
  const now = new Date()

  // Custom range always wins over a quick-filter preset if both were
  // somehow sent — an explicit date is a stronger signal than a pill click.
  if (startDate) {
    return {
      start: startOfDay(new Date(startDate)),
      end: endDate ? endOfDay(new Date(endDate)) : endOfDay(now),
    }
  }

  switch (range) {
    case QUICK_RANGES.TODAY:
      return { start: startOfDay(now), end: endOfDay(now) }
    case QUICK_RANGES.WEEK:
      return { start: startOfWeek(now), end: endOfDay(now) }
    case QUICK_RANGES.MONTH:
      return { start: startOfMonth(now), end: endOfDay(now) }
    case QUICK_RANGES.YEAR:
      return { start: startOfYear(now), end: endOfDay(now) }
    default:
      break
  }

  if (defaultMonthsBack) {
    const start = new Date(now.getFullYear(), now.getMonth() - (defaultMonthsBack - 1), 1, 0, 0, 0, 0)
    return { start, end: endOfDay(now) }
  }

  if (defaultDays) {
    const start = startOfDay(now)
    start.setDate(start.getDate() - (defaultDays - 1))
    return { start, end: endOfDay(now) }
  }

  // No filter, no caller default: "start" of null means "no lower bound",
  // i.e. all-time — buildCreatedAtMatch below turns that into an empty
  // match stage instead of a bogus `$gte: null`.
  return { start: null, end: endOfDay(now) }
}

// { start: null, ... } -> {} (no filter stage, matches everything)
// { start: <Date>, end: <Date> } -> { createdAt: { $gte, $lte } }
export const buildCreatedAtMatch = ({ start, end }) => (start ? { createdAt: { $gte: start, $lte: end } } : {})

// Revenue Trend needs to decide "bucket by day or by month" based on how
// wide the selected window is — a 12-month range plotted daily would be an
// unreadable 365-point line, and a "Today" range plotted monthly would be a
// single flat bar. 31 days is the cutoff: a whole month (28-31 days) still
// reads fine as a daily line; anything wider switches to monthly buckets.
export const resolveGranularity = ({ start, end }) => {
  if (!start) return 'month'
  const spanMs = end.getTime() - start.getTime()
  const spanDays = spanMs / (1000 * 60 * 60 * 24)
  return spanDays <= 31 ? 'day' : 'month'
}
