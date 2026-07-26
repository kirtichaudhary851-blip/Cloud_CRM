import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

// Signs a JWT for a given payload (always `{ userId, role }` — never put
// the password or other sensitive data in here, the payload is only
// Base64-encoded, not encrypted, so anyone can read it).
export const generateToken = (payload) => jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn })
