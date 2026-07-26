import { Contact } from '../models/Contact.model.js'
import { Company } from '../models/Company.model.js'
import { Deal } from '../models/Deal.model.js'
import { Task } from '../models/Task.model.js'
import { Activity } from '../models/Activity.model.js'
import { DEAL_STAGES } from '../constants/dealStages.js'
import { TASK_STATUS } from '../constants/taskStatus.js'
// Shared with analytics.service.js — see that file's header comment and
// utils/getOwnerFilter.js for why this moved out of this file (Phase 4C).
import { getOwnerFilter } from '../utils/getOwnerFilter.js'

export const getDashboardSummary = async (user) => {
  const ownerFilter = getOwnerFilter(user)

  // All five run in parallel — they're independent reads, so there's no
  // reason to await them one at a time and add up their latencies.
  const [totalContacts, totalCompanies, totalDeals, pendingTasks, revenueResult] = await Promise.all([
    Contact.countDocuments(ownerFilter),
    Company.countDocuments(ownerFilter),
    Deal.countDocuments(ownerFilter),
    Task.countDocuments({ ...ownerFilter, status: TASK_STATUS.PENDING }),
    // "Revenue" = money actually closed, not pipeline value — only deals
    // in the `won` stage are summed. A deal still `qualified` or
    // `proposal` hasn't earned anything yet no matter its `value`.
    Deal.aggregate([
      { $match: { ...ownerFilter, stage: DEAL_STAGES.WON } },
      { $group: { _id: null, total: { $sum: '$value' } } },
    ]),
  ])

  return {
    totalContacts,
    totalCompanies,
    totalDeals,
    // aggregate() returns an array; it's empty when there are no matching
    // documents at all (not even a zero) — `?.total || 0` covers that.
    totalRevenue: revenueResult[0]?.total || 0,
    pendingTasks,
  }
}

const DEFAULT_LIST_LIMIT = 5
const MAX_LIST_LIMIT = 20

// Same "clamp it, don't trust it" idea as pagination.js's getPagination —
// a query param is user input, so bound it before it reaches a query.
const getSafeLimit = (rawLimit) => Math.min(MAX_LIST_LIMIT, Math.max(1, Number(rawLimit) || DEFAULT_LIST_LIMIT))

export const getRecentActivities = async (user, rawLimit) => {
  const ownerFilter = getOwnerFilter(user)
  const limit = getSafeLimit(rawLimit)

  // .lean() — these are read-only, display-only documents; skipping
  // Mongoose's document wrapper (change tracking, methods, etc.) is faster
  // and there's nothing here that needs it.
  return Activity.find(ownerFilter).sort({ createdAt: -1 }).limit(limit).lean()
}

export const getUpcomingTasks = async (user, rawLimit) => {
  const ownerFilter = getOwnerFilter(user)
  const limit = getSafeLimit(rawLimit)

  // "Upcoming" = not yet completed, soonest due date first. Deliberately
  // NOT filtering on dueDate >= today — an overdue-but-still-pending task
  // is exactly the kind of thing a salesperson most needs to see first.
  return Task.find({ ...ownerFilter, status: { $ne: TASK_STATUS.COMPLETED } })
    .sort({ dueDate: 1 })
    .limit(limit)
    .lean()
}
