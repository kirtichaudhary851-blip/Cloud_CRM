import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { ROLES, DEFAULT_ROLE } from '../constants/roles.js'
import { USER_STATUS, DEFAULT_USER_STATUS } from '../constants/userStatus.js'
import { env } from '../config/env.js'
import { hashToken } from '../utils/hashToken.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      // Never returned by default on `find`/`findOne` — a query must
      // explicitly opt in with `.select('+password')` (Phase 3B, login only).
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: DEFAULT_ROLE,
    },
    profileImage: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: DEFAULT_USER_STATUS,
    },
    // Forgot-password flow (Phase 3D). Both are `select: false` — same
    // reasoning as `password` above: a stolen token is as dangerous as a
    // stolen password, so it must never come back on a normal find/findOne.
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    // Adds and auto-manages `createdAt` / `updatedAt` — no need to declare
    // or update them manually anywhere in the app.
    timestamps: true,
    toJSON: {
      // Defense in depth: even if a query ever accidentally selects the
      // password (e.g. `.select('+password')` for login), it can never
      // leave the server inside a JSON response — `res.json()` calls this
      // transform automatically before serializing.
      transform: (_doc, ret) => {
        delete ret.password
        delete ret.passwordResetToken
        delete ret.passwordResetExpires
        delete ret.__v
        return ret
      },
    },
  },
)

// `email: { unique: true }` above already creates a unique index for the
// "does this email exist" lookup (register/login). This one speeds up the
// other query auth relies on: "find users by role" (RBAC/admin lists).
userSchema.index({ role: 1 })

// Runs automatically before every `.save()`. Only re-hashes the password
// when it was actually changed — otherwise updating, say, a user's phone
// number would re-hash the already-hashed password and break their login.
// Async functions signal completion by resolving/returning — mixing this
// with a callback-style `next` parameter is what caused the original bug
// here (Mongoose/Kareem don't pass `next` to an async hook).
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return

  const salt = await bcrypt.genSalt(env.bcryptSaltRounds)
  this.password = await bcrypt.hash(this.password, salt)
})

// Used by the login flow to check a submitted password against the stored
// hash. `this.password` is only populated when the query that loaded the
// user explicitly used `.select('+password')` — see auth.service.js.
userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Generates the forgot-password token. Returns the RAW token (goes in the
// email link) while storing only its HASH on `this` — mirrors why we never
// store plaintext passwords. Caller is responsible for `await user.save()`
// afterwards; this method only mutates the in-memory document.
userSchema.methods.createPasswordResetToken = function createPasswordResetToken() {
  const rawToken = crypto.randomBytes(32).toString('hex')

  this.passwordResetToken = hashToken(rawToken)
  this.passwordResetExpires = Date.now() + env.passwordResetExpiresMinutes * 60 * 1000

  return rawToken
}

export const User = mongoose.model('User', userSchema)
