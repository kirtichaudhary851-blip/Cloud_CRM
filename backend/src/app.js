import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import { notFound } from './middlewares/notFound.middleware.js'
import { errorHandler } from './middlewares/error.middleware.js'
import v1Routes from './routes/v1/index.js'

const app = express()

// Security headers
app.use(helmet())

// Allow only the frontend's origin to call this API
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
)

// Parse incoming JSON request bodies
app.use(express.json())

// HTTP request logging (dev-friendly console output)
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'))
}

// Basic rate limiting to reduce abuse
app.use(
  rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMaxRequests,
  }),
)

// Temporary health-check route — proves the server is alive.
// Real API routes (/api/v1/...) will be mounted here in later phases.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CRM backend is running',
  })
})

// All versioned API resources (auth, and later contacts/deals/...) live here.
app.use('/api/v1', v1Routes)

// These two MUST stay last: notFound catches unmatched routes, and
// errorHandler catches everything thrown/forwarded via next(err) above it.
app.use(notFound)
app.use(errorHandler)

export default app
