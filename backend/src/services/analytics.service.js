import { Deal } from '../models/Deal.model.js'
import { Contact } from '../models/Contact.model.js'
import { Task } from '../models/Task.model.js'
import { DEAL_STAGES } from '../constants/dealStages.js'
import { TASK_STATUS } from '../constants/taskStatus.js'
import { getOwnerFilter } from '../utils/getOwnerFilter.js'
import { resolveDateRange, buildCreatedAtMatch, resolveGranularity } from '../utils/resolveDateRange.js'

// Same split as dashboard.service.js: controllers only read the request and
// send the response, all the actual querying happens here. Every function
// below follows the same three steps —
//   1. scope by role      -> getOwnerFilter(user)
//   2. scope by date       -> resolveDateRange(query, ...) + buildCreatedAtMatch(...)
//   3. aggregate + reshape -> Model.aggregate([...]) then turn Mongo's
//                             { _id: <group key>, ... } shape into plain
//                             objects a Recharts component can consume
//                             directly, with zero-filled gaps so a stage/
//                             month/status with no data still appears
//                             instead of silently vanishing from the chart.

const STAGE_LABELS = {
  [DEAL_STAGES.NEW]: 'New',
  [DEAL_STAGES.QUALIFIED]: 'Qualified',
  [DEAL_STAGES.PROPOSAL]: 'Proposal',
  [DEAL_STAGES.WON]: 'Won',
  [DEAL_STAGES.LOST]: 'Lost',
}

const TASK_STATUS_LABELS = {
  [TASK_STATUS.PENDING]: 'Pending',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.COMPLETED]: 'Completed',
}

const MONTH_LABEL_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })
const DAY_LABEL_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

// One entry per calendar month from `start` to `end`, inclusive — e.g.
// [{year:2026,month:1}, {year:2026,month:2}, ...]. Time-series charts map
// over THIS list (not over whatever Mongo returned) so a month with zero
// activity still renders as a zero point instead of a gap in the line.
const buildMonthBuckets = (start, end) => {
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1)
  const last = new Date(end.getFullYear(), end.getMonth(), 1)
  const buckets = []
  while (cursor <= last) {
    buckets.push({ year: cursor.getFullYear(), month: cursor.getMonth() + 1 })
    cursor.setMonth(cursor.getMonth() + 1)
  }
  return buckets
}

// Same idea as buildMonthBuckets, one entry per calendar day — used by
// Revenue Trend when the selected range is narrow enough to plot daily.
const buildDayBuckets = (start, end) => {
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate())
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate())
  const buckets = []
  while (cursor <= last) {
    buckets.push({ year: cursor.getFullYear(), month: cursor.getMonth() + 1, day: cursor.getDate() })
    cursor.setDate(cursor.getDate() + 1)
  }
  return buckets
}

// -----------------------------------------------------------------------
// 1. Monthly Revenue — Line Chart, always the last 12 calendar months.
// -----------------------------------------------------------------------
// Deliberately ignores any ?range/startDate/endDate the client sends. This
// is the one "always there, always the same window" trend card every other
// (filterable) chart on the Reports page sits next to — see Revenue Trend
// below for the filter-aware version of the same underlying data.
export const getMonthlyRevenue = async (user) => {
  const ownerFilter = getOwnerFilter(user)
  const end = new Date()
  const start = new Date(end.getFullYear(), end.getMonth() - 11, 1)

  // Stage 1 ($match): only WON deals count as revenue, and only ones
  // created in the last 12 months, and only ones this user is allowed to
  // see. Stage 2 ($group): bucket the survivors by the year+month their
  // createdAt falls in, summing `value` and counting deals per bucket.
  const results = await Deal.aggregate([
    { $match: { ...ownerFilter, stage: DEAL_STAGES.WON, createdAt: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$value' },
        deals: { $sum: 1 },
      },
    },
  ])

  const byKey = new Map(results.map((row) => [`${row._id.year}-${row._id.month}`, row]))

  const chart = buildMonthBuckets(start, end).map(({ year, month }) => {
    const row = byKey.get(`${year}-${month}`)
    return {
      month: MONTH_LABEL_FORMAT.format(new Date(year, month - 1, 1)),
      revenue: row?.revenue || 0,
      deals: row?.deals || 0,
    }
  })

  return { chart, totalRevenue: chart.reduce((sum, point) => sum + point.revenue, 0) }
}

// -----------------------------------------------------------------------
// 2. Revenue Trend — Line Chart, the filter-aware sibling of #1.
// -----------------------------------------------------------------------
// This is the chart the Date Range Filter / Quick Filters visibly drive.
// Granularity adapts to the selected window (resolveGranularity): a narrow
// window (<=31 days, e.g. "Today"/"This Week"/"This Month") plots daily
// points; a wide one (e.g. "This Year" or no filter) plots monthly points —
// plotting a full year daily would be 365 unreadable points.
export const getRevenueTrend = async (user, query) => {
  const ownerFilter = getOwnerFilter(user)
  const range = resolveDateRange(query, { defaultDays: 30 })
  const granularity = resolveGranularity(range)
  const match = { ...ownerFilter, stage: DEAL_STAGES.WON, ...buildCreatedAtMatch(range) }

  if (granularity === 'day') {
    const results = await Deal.aggregate([
      { $match: match },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } },
          revenue: { $sum: '$value' },
        },
      },
    ])
    const byKey = new Map(results.map((row) => [`${row._id.year}-${row._id.month}-${row._id.day}`, row]))
    const chart = buildDayBuckets(range.start, range.end).map(({ year, month, day }) => {
      const row = byKey.get(`${year}-${month}-${day}`)
      return { label: DAY_LABEL_FORMAT.format(new Date(year, month - 1, day)), revenue: row?.revenue || 0 }
    })
    return { chart, granularity }
  }

  const results = await Deal.aggregate([
    { $match: match },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$value' },
      },
    },
  ])
  const byKey = new Map(results.map((row) => [`${row._id.year}-${row._id.month}`, row]))
  const chart = buildMonthBuckets(range.start, range.end).map(({ year, month }) => {
    const row = byKey.get(`${year}-${month}`)
    return { label: MONTH_LABEL_FORMAT.format(new Date(year, month - 1, 1)), revenue: row?.revenue || 0 }
  })
  return { chart, granularity }
}

// -----------------------------------------------------------------------
// 3. Deals by Stage — Bar Chart. Default window: all-time.
// -----------------------------------------------------------------------
export const getDealsByStage = async (user, query) => {
  const ownerFilter = getOwnerFilter(user)
  const range = resolveDateRange(query)
  const match = { ...ownerFilter, ...buildCreatedAtMatch(range) }

  // Group every deal (any stage) by its `stage` field.
  const results = await Deal.aggregate([
    { $match: match },
    { $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } },
  ])

  const byStage = new Map(results.map((row) => [row._id, row]))

  // Mapped over the DEAL_STAGES enum (not over whatever Mongo happened to
  // return) so every pipeline stage appears in a fixed, meaningful order —
  // New -> Qualified -> Proposal -> Won -> Lost — even at zero. A stage
  // silently missing from a bar chart reads as "that stage doesn't exist",
  // which is wrong; it just has no deals in this window.
  const chart = Object.values(DEAL_STAGES).map((stage) => {
    const row = byStage.get(stage)
    return { stage, label: STAGE_LABELS[stage], count: row?.count || 0, value: row?.value || 0 }
  })

  return { chart }
}

// -----------------------------------------------------------------------
// 4. Deals Won vs Lost — Pie Chart. Default window: all-time.
// -----------------------------------------------------------------------
export const getDealsWonVsLost = async (user, query) => {
  const ownerFilter = getOwnerFilter(user)
  const range = resolveDateRange(query)
  // Only the two terminal stages matter here — a deal still `qualified` or
  // `proposal` is neither won nor lost yet.
  const match = { ...ownerFilter, stage: { $in: [DEAL_STAGES.WON, DEAL_STAGES.LOST] }, ...buildCreatedAtMatch(range) }

  const results = await Deal.aggregate([
    { $match: match },
    { $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } },
  ])

  const byStage = new Map(results.map((row) => [row._id, row]))
  const won = byStage.get(DEAL_STAGES.WON)
  const lost = byStage.get(DEAL_STAGES.LOST)
  const wonCount = won?.count || 0
  const lostCount = lost?.count || 0
  const totalCount = wonCount + lostCount

  const chart = [
    { status: DEAL_STAGES.WON, label: 'Won', count: wonCount, value: won?.value || 0 },
    { status: DEAL_STAGES.LOST, label: 'Lost', count: lostCount, value: lost?.value || 0 },
  ]

  return { chart, winRate: totalCount ? Math.round((wonCount / totalCount) * 100) : 0 }
}

// -----------------------------------------------------------------------
// 5. New Contacts Per Month — Area Chart. Default window: last 12 months.
// -----------------------------------------------------------------------
export const getContactsGrowth = async (user, query) => {
  const ownerFilter = getOwnerFilter(user)
  const range = resolveDateRange(query, { defaultMonthsBack: 12 })
  const match = { ...ownerFilter, ...buildCreatedAtMatch(range) }

  const results = await Contact.aggregate([
    { $match: match },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
  ])

  const byKey = new Map(results.map((row) => [`${row._id.year}-${row._id.month}`, row]))
  const chart = buildMonthBuckets(range.start, range.end).map(({ year, month }) => {
    const row = byKey.get(`${year}-${month}`)
    return { month: MONTH_LABEL_FORMAT.format(new Date(year, month - 1, 1)), count: row?.count || 0 }
  })

  return { chart }
}

// -----------------------------------------------------------------------
// 6. Tasks Status Summary — Donut Chart. Default window: all-time.
// -----------------------------------------------------------------------
export const getTasksStatusSummary = async (user, query) => {
  const ownerFilter = getOwnerFilter(user)
  const range = resolveDateRange(query)
  const match = { ...ownerFilter, ...buildCreatedAtMatch(range) }

  const results = await Task.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }])

  const byStatus = new Map(results.map((row) => [row._id, row]))
  const chart = Object.values(TASK_STATUS).map((status) => ({
    status,
    label: TASK_STATUS_LABELS[status],
    count: byStatus.get(status)?.count || 0,
  }))

  return { chart }
}

// -----------------------------------------------------------------------
// 7. Top Sales Executives — leaderboard. Default window: all-time.
// -----------------------------------------------------------------------
const TOP_EXECUTIVES_LIMIT = 5

export const getTopSalesExecutives = async (user, query) => {
  // No getOwnerFilter() call here — deliberately. This endpoint is already
  // route-gated to Admin/Sales Manager only (analytics.routes.js), and a
  // leaderboard that only ever showed the viewer's own single row would
  // defeat its purpose: it exists to compare performance ACROSS the team.
  const range = resolveDateRange(query)
  const match = { stage: DEAL_STAGES.WON, ...buildCreatedAtMatch(range) }

  const leaderboard = await Deal.aggregate([
    // Only closed-won deals count toward a "sales executive" ranking.
    { $match: match },
    // Group every won deal by who owns it, summing their revenue and
    // counting how many deals they closed.
    { $group: { _id: '$owner', totalRevenue: { $sum: '$value' }, dealsWon: { $sum: 1 } } },
    // Highest revenue first, top 5 only — a leaderboard, not a full roster.
    { $sort: { totalRevenue: -1 } },
    { $limit: TOP_EXECUTIVES_LIMIT },
    // $lookup is Mongo's JOIN: pulls in the matching User document for
    // each owner ID so the response can show a name instead of a raw
    // ObjectId. Doing this as one pipeline stage means one round-trip to
    // the database instead of looping over 5 rows and querying User
    // separately for each (the classic "N+1 query" beginner mistake).
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    // $lookup always produces an array (even for a single match) — $unwind
    // flattens that single-element array back into a plain object.
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        fullName: '$user.fullName',
        profileImage: '$user.profileImage',
        totalRevenue: 1,
        dealsWon: 1,
      },
    },
  ])

  return { leaderboard }
}
