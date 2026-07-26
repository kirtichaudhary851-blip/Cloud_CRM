import mongoose from 'mongoose'
import { ACTIVITY_TYPES } from '../constants/activityTypes.js'

// Started schema-only in Phase 4B; Phase 5B's Contacts CRUD started writing
// CONTACT_CREATED events, and Phase 5C adds the `contact` link below so a
// single contact's own history can be queried, not just the global
// owner-wide dashboard feed.
const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(ACTIVITY_TYPES),
      required: true,
    },
    // Human-readable line for the feed, e.g. "Created contact Priya Sharma".
    // Built once at write time (by whichever module logs the activity) so
    // the read side (dashboard, contact timeline) stays simple — no
    // per-type formatting logic needed there.
    message: {
      type: String,
      required: true,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Optional: which contact this activity is ABOUT (not who performed
    // it — that's `owner`). Only contact-related activity types set this;
    // a deal/task activity (once those modules exist) would leave it null.
    // This is what makes GET /contacts/:id/activities possible — without
    // it, an activity is only ever queryable by owner, never by "which
    // record was this about".
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },
  },
  { timestamps: true },
)

// Matches /dashboard/activities's exact query shape: filter by owner (or
// not, for Admin/Manager), sort newest first.
activitySchema.index({ owner: 1, createdAt: -1 })
// Matches GET /contacts/:id/activities's query shape: this contact's
// events, newest first.
activitySchema.index({ contact: 1, createdAt: -1 })

export const Activity = mongoose.model('Activity', activitySchema)
