import { Router } from 'express'
import { listUsers, changeUserRole, changeUserStatus } from '../../controllers/user.controller.js'
import { validate } from '../../middlewares/validate.middleware.js'
import { validateUpdateRoleInput, validateUpdateStatusInput } from '../../validations/user.validation.js'
import { verifyJWT, authorizeRoles } from '../../middlewares/auth.middleware.js'
import { ROLES } from '../../constants/roles.js'

const router = Router()

// Every route below requires BOTH a valid JWT (verifyJWT) AND the Admin
// role (authorizeRoles) — the "Only Admin: User Management" example from
// the RBAC spec. A logged-in Sales Manager or Sales Executive gets a 403
// Forbidden from authorizeRoles before any controller here ever runs.
router.use(verifyJWT, authorizeRoles(ROLES.ADMIN))

router.get('/', listUsers)
router.patch('/:id/role', validate(validateUpdateRoleInput), changeUserRole)
router.patch('/:id/status', validate(validateUpdateStatusInput), changeUserStatus)

export default router
