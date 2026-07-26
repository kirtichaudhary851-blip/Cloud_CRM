import crypto from 'crypto'

// SHA-256 is fine here (unlike passwords, this hashes a 32-byte random
// token — already far too high-entropy to brute-force, so bcrypt's
// deliberate slowness isn't needed). Same function must be used to create
// AND to verify the token, or a correct token would never match.
export const hashToken = (rawToken) => crypto.createHash('sha256').update(rawToken).digest('hex')
