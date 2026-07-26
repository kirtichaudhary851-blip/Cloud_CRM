import mongoose from 'mongoose'
import { CONTACT_STATUS, DEFAULT_CONTACT_STATUS } from '../constants/contactStatus.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Phase 5B: the real Contacts module. `owner` already existed (Phase 4B) and
// is what dashboard.service.js / analytics.service.js scope their queries
// by — it IS the "Assigned Sales Executive" from the product spec, just
// named after its RBAC role rather than its business label. Renaming it
// would silently break those two already-working modules, so the name stays;
// only the field list around it grows.
const contactSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
      // Enforces "no two contacts share an email" at the database level —
      // the last line of defense behind contact.service.js's own pre-check
      // (see that file for why both layers exist).
      unique: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    jobTitle: {
      type: String,
      trim: true,
      default: '',
    },
    leadSource: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(CONTACT_STATUS),
      default: DEFAULT_CONTACT_STATUS,
    },
    // The Assigned Sales Executive — see header comment. Required because
    // every contact must be someone's responsibility; this is also the
    // field getOwnerFilter() reads to scope a Sales Executive to "own
    // contacts only".
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    // Added in Phase 5B as a schema-only field; Phase 5C's Part 6 (Tags)
    // is what actually reads/writes it via contact.service.js's
    // addContactTags/removeContactTag.
    tags: {
      type: [String],
      default: [],
    },
    // The contact's single profile photo (Part 7). Mirrors User.profileImage
    // — one field pair, not a list, because a contact only ever has one
    // current photo. `photoPublicId` is Cloudinary's identifier for the
    // uploaded asset, needed to delete the OLD photo from Cloudinary when a
    // new one replaces it (see contact.service.js's updateContactPhoto) —
    // without it we'd have no way to remove the previous file, just silently
    // orphaning it in cloud storage forever.
    photoUrl: {
      type: String,
      default: '',
    },
    photoPublicId: {
      type: String,
      default: '',
    },
    // Audit trail, distinct from `owner`: createdBy/updatedBy record WHO
    // performed the action (could be an Admin acting on someone else's
    // behalf), while `owner` records who the contact is currently assigned
    // to. The two only diverge when an Admin/Sales Manager creates or
    // reassigns a contact on another executive's behalf.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    // Virtuals are computed properties — never stored, never go stale.
    // toJSON must be told to include them, or res.json() would silently
    // drop `fullName` from every API response.
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// A computed, read-only property — NOT a database column. Always derived
// from firstName/lastName at read time, so it can never disagree with them
// the way a manually-synced stored field could.
contactSchema.virtual('fullName').get(function getFullName() {
  return `${this.firstName} ${this.lastName}`.trim()
})

contactSchema.index({ owner: 1 })
// Speeds up analytics.service.js's Contacts Growth date-range aggregation
// (Phase 4C), and Phase 5C's date-created filter/sort (Parts 2 & 3).
contactSchema.index({ createdAt: 1 })
// Phase 5C (Parts 2 & 3): every one of these fields can now be filtered
// and/or sorted on by getAllContacts. Indexing them means MongoDB can
// satisfy "status = X" or "sort by company" straight from the index
// instead of scanning every contact document in the collection.
contactSchema.index({ status: 1 })
contactSchema.index({ leadSource: 1 })
contactSchema.index({ company: 1 })
// Array fields automatically get a "multikey" index — one index entry per
// tag in the array — which is exactly what makes `{ tags: 'VIP' }` (any
// contact that HAS this tag among possibly several) fast.
contactSchema.index({ tags: 1 })

export const Contact = mongoose.model('Contact', contactSchema)
