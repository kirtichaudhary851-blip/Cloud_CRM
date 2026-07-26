import { Router } from 'express'
import {
  monthlyRevenue,
  revenueTrend,
  dealsByStage,
  dealsWonVsLost,
  contactsGrowth,
  tasksStatusSummary,
  topSalesExecutives,
} from '../../controllers/analytics.controller.js'
import { verifyJWT, authorizeRoles } from '../../middlewares/auth.middleware.js'
import { ROLES } from '../../constants/roles.js'

const router = Router()

// Unlike dashboard.routes.js (no authorizeRoles — every role gets SOME
// dashboard data), analytics is all-or-nothing: a Sales Executive should
// never reach these endpoints, not even scoped to their own records. That
// makes this route-level RBAC (item 7/8), not data-level RBAC — the
// authorizeRoles() middleware built in Phase 3D is exactly for this case.
router.use(verifyJWT, authorizeRoles(ROLES.ADMIN, ROLES.SALES_MANAGER))

router.get('/revenue/monthly', monthlyRevenue)
router.get('/revenue/trend', revenueTrend)
router.get('/deals/by-stage', dealsByStage)
router.get('/deals/won-lost', dealsWonVsLost)
router.get('/contacts/growth', contactsGrowth)
router.get('/tasks/status', tasksStatusSummary)
router.get('/sales-executives/top', topSalesExecutives)

export default router
