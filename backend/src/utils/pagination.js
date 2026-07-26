const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100

// Turns raw `req.query` into safe, bounded pagination values plus the
// Mongoose `skip`/`limit` pair. Generic REST concern — every future
// "list" endpoint (contacts, deals, tasks, ...) will reuse this.
export const getPagination = (query = {}) => {
  const page = Math.max(DEFAULT_PAGE, Number(query.page) || DEFAULT_PAGE)
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || DEFAULT_LIMIT))
  const skip = (page - 1) * limit

  return { page, limit, skip }
}

export const buildPaginationMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
})
