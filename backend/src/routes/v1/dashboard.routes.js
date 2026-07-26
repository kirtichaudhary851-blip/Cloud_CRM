import { Router } from 'express'
import { getSummary, getActivities, getTasks } from '../../controllers/dashboard.controller.js'
import { verifyJWT } from '../../middlewares/auth.middleware.js'

const router = Router()

// Every dashboard route requires a valid session (item 7). Deliberately NO
// authorizeRoles() call here, unlike user.routes.js — every role (Admin,
// Sales Manager, Sales Executive) is allowed to see A dashboard; they just
// see different DATA. That scoping happens inside dashboard.service.js's
// getOwnerFilter, not at the route level. This is "RBAC where required"
// (item 8) applied correctly: route-level RBAC would be wrong here since
// it's all-or-nothing, and every role needs some access.
router.use(verifyJWT)

router.get('/summary', getSummary)
router.get('/activities', getActivities)
router.get('/tasks', getTasks)

export default router
