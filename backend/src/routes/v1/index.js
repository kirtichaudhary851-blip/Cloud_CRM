import { Router } from 'express'
import authRoutes from './auth.routes.js'
import userRoutes from './user.routes.js'
import dashboardRoutes from './dashboard.routes.js'
import analyticsRoutes from './analytics.routes.js'
import contactRoutes from './contact.routes.js'

// Combines every v1 resource router into one. app.js mounts this single
// router at /api/v1 — adding a new resource later (deals, tasks, ...)
// means one new line here, not a new app.use() in app.js.
const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/dashboard', dashboardRoutes)
router.use('/analytics', analyticsRoutes)
router.use('/contacts', contactRoutes)

export default router
