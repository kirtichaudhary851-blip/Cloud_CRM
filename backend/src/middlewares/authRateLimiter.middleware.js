import rateLimit from 'express-rate-limit'

// Tighter than the global API rate limiter in app.js — login/register are
// the endpoints most worth protecting from brute-force/credential-stuffing.
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again in a few minutes.',
  },
})
