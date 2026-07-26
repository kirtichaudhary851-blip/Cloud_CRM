import { Contact } from '../models/Contact.model.js'
import { User } from '../models/User.model.js'
import { Activity } from '../models/Activity.model.js'
import { ApiError } from '../utils/ApiError.js'
import { getPagination, buildPaginationMeta } from '../utils/pagination.js'
import { getOwnerFilter } from '../utils/getOwnerFilter.js'
import { isValidObjectId } from '../validations/validators.js'
import { ROLES } from '../constants/roles.js'
import { USER_STATUS } from '../constants/userStatus.js'
import { ACTIVITY_TYPES } from '../constants/activityTypes.js'
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryUpload.js'

// Every field a client is allowed to set directly on a normal update.
// Deliberately excludes `owner` (handled by resolveOwner), createdBy/
// updatedBy (never client-controlled), tags (handled by its own
// add/remove endpoints — see Part 6), and photoUrl/photoPublicId (only
// ever set by the photo-upload endpoint, never by hand). Whitelisting
// like this means a request body with extra/unknown keys can never leak
// into the document — the "mass assignment" mistake this guards against.
const EDITABLE_FIELDS = ['firstName', 'lastName', 'email', 'phone', 'company', 'jobTitle', 'leadSource', 'status', 'notes']

// ---------------------------------------------------------------------
// Shared helpers (owner resolution, uniqueness, activity logging)
// ---------------------------------------------------------------------

// Decides who a contact's `owner` (Assigned Sales Executive) should be.
// This is the actual security boundary for "Sales Executive cannot modify
// another user's contacts" — everything else (a disabled dropdown on the
// frontend) is UX polish on top of this.
const resolveOwner = async ({ actingUser, requestedOwnerId }) => {
  if (actingUser.role === ROLES.SALES_EXECUTIVE) {
    return actingUser._id
  }

  if (!requestedOwnerId) {
    return actingUser._id
  }

  const ownerUser = await User.findById(requestedOwnerId)
  if (!ownerUser) {
    throw ApiError.badRequest('The selected sales executive does not exist.')
  }

  return ownerUser._id
}

const assertEmailIsUnique = async (email, excludeContactId) => {
  if (!email) return

  const normalizedEmail = email.toLowerCase().trim()
  const filter = { email: normalizedEmail }
  if (excludeContactId) {
    filter._id = { $ne: excludeContactId }
  }

  const existing = await Contact.findOne(filter)
  if (existing) {
    throw ApiError.conflict('A contact with this email already exists.')
  }
}

const runOrThrowConflict = async (operation) => {
  try {
    return await operation()
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict('A contact with this email already exists.')
    }
    throw error
  }
}

// Every mutation below (create, update, tag, file upload) calls this so
// the Activity Timeline (Part 8) stays a byproduct of normal writes,
// never something a caller has to remember to do separately.
const logContactActivity = ({ type, message, owner, contactId }) =>
  Activity.create({ type, message, owner, contact: contactId })

// ---------------------------------------------------------------------
// Part 1 & 2 & 3: search, filters, sorting
// ---------------------------------------------------------------------

// Regex metacharacters (. * + ? etc.) have special meaning inside a
// RegExp — a search for "3+ years" would otherwise be interpreted as
// "one or more 3s" instead of a literal string. Escaping them is what
// makes free-text search safe to feed into `new RegExp()`.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Accepts either a real array (Express parses repeated query keys like
// ?status=a&status=b into one automatically) or a single comma-separated
// string (?status=a,b) — convenient for manual testing in a browser URL
// or Postman without needing repeated keys.
const toArray = (value) => {
  if (!value) return []
  if (Array.isArray(value)) return value
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const buildContactFilter = (user, query) => {
  // Start from the RBAC scope (Sales Executive -> own contacts only) —
  // every filter below can only ever narrow this further, never widen it.
  const filter = { ...getOwnerFilter(user) }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i')
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { phone: regex }, { company: regex }]
  }

  const statusList = toArray(query.status)
  if (statusList.length > 0) {
    filter.status = { $in: statusList }
  }

  const leadSourceList = toArray(query.leadSource)
  if (leadSourceList.length > 0) {
    filter.leadSource = { $in: leadSourceList }
  }

  const tagList = toArray(query.tags)
  if (tagList.length > 0) {
    // A contact matches if its `tags` array contains ANY of the selected
    // tags — Mongo's multikey index (Contact.model.js) makes this fast.
    filter.tags = { $in: tagList }
  }

  if (query.company) {
    filter.company = new RegExp(escapeRegex(query.company.trim()), 'i')
  }

  // Only applied when RBAC hasn't already fixed `owner` to the acting
  // user — see the header comment above buildContactFilter. A Sales
  // Executive sending ?owner=<someone-else> simply has it ignored, not
  // rejected, since their view was already correctly scoped either way.
  const ownerList = toArray(query.owner).filter(isValidObjectId)
  if (ownerList.length > 0 && !filter.owner) {
    filter.owner = { $in: ownerList }
  }

  if (query.dateFrom || query.dateTo) {
    filter.createdAt = {}
    if (query.dateFrom) {
      filter.createdAt.$gte = new Date(query.dateFrom)
    }
    if (query.dateTo) {
      // Without this, "2026-07-26" would mean midnight at the START of
      // that day, silently excluding every contact created later that
      // same day — a classic off-by-one date-range mistake.
      const endOfDay = new Date(query.dateTo)
      endOfDay.setHours(23, 59, 59, 999)
      filter.createdAt.$lte = endOfDay
    }
  }

  return filter
}

// A fixed, known set of sortable fields — see the header comment above
// this whole section for why this can never just forward req.query.sortBy
// straight into .sort().
const SORTABLE_FIELDS = {
  name: ['firstName', 'lastName'],
  createdAt: ['createdAt'],
  updatedAt: ['updatedAt'],
  company: ['company'],
  status: ['status'],
}

const buildSort = (sortBy, sortOrder) => {
  const fields = SORTABLE_FIELDS[sortBy] || SORTABLE_FIELDS.createdAt
  const direction = sortOrder === 'asc' ? 1 : -1
  return fields.reduce((sort, field) => ({ ...sort, [field]: direction }), {})
}

// ---------------------------------------------------------------------
// Core CRUD (Phase 5B, now with search/filter/sort added to the list)
// ---------------------------------------------------------------------

export const createContact = async ({ actingUser, payload }) => {
  const owner = await resolveOwner({ actingUser, requestedOwnerId: payload.owner })

  await assertEmailIsUnique(payload.email)

  const contact = await runOrThrowConflict(() =>
    Contact.create({
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      company: payload.company,
      jobTitle: payload.jobTitle,
      leadSource: payload.leadSource,
      status: payload.status,
      notes: payload.notes,
      owner,
      createdBy: actingUser._id,
      updatedBy: actingUser._id,
    }),
  )

  await logContactActivity({
    type: ACTIVITY_TYPES.CONTACT_CREATED,
    message: `${contact.fullName} was added as a new contact.`,
    owner,
    contactId: contact._id,
  })

  return getContactById({ user: actingUser, contactId: contact._id })
}

export const getAllContacts = async ({ user, query }) => {
  const filter = buildContactFilter(user, query)
  const sort = buildSort(query.sortBy, query.sortOrder)
  const { page, limit, skip } = getPagination(query)

  const [contacts, total] = await Promise.all([
    Contact.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('owner', 'fullName email role')
      .populate('createdBy', 'fullName')
      .populate('updatedBy', 'fullName'),
    Contact.countDocuments(filter),
  ])

  return { contacts, meta: buildPaginationMeta({ page, limit, total }) }
}

// Exported (not just used internally) so note.service.js and
// contactFile.service.js can reuse the EXACT same "does this id exist AND
// is this user allowed to touch it" check, instead of each re-implementing
// the same security-critical id+ownership query on their own — a bug fixed
// here automatically fixes it everywhere this is used.
export const findContactDocOrThrow = async ({ user, contactId }) => {
  if (!isValidObjectId(contactId)) {
    throw ApiError.badRequest('Invalid contact id.')
  }

  const contact = await Contact.findOne({ _id: contactId, ...getOwnerFilter(user) })

  if (!contact) {
    throw ApiError.notFound('Contact not found.')
  }

  return contact
}

export const getContactById = async ({ user, contactId }) => {
  if (!isValidObjectId(contactId)) {
    throw ApiError.badRequest('Invalid contact id.')
  }

  const contact = await Contact.findOne({ _id: contactId, ...getOwnerFilter(user) })
    .populate('owner', 'fullName email role')
    .populate('createdBy', 'fullName')
    .populate('updatedBy', 'fullName')

  if (!contact) {
    throw ApiError.notFound('Contact not found.')
  }

  return contact
}

export const updateContact = async ({ user, contactId, payload }) => {
  const contact = await findContactDocOrThrow({ user, contactId })

  if (payload.email) {
    await assertEmailIsUnique(payload.email, contact._id)
  }

  EDITABLE_FIELDS.forEach((field) => {
    if (payload[field] !== undefined) {
      contact[field] = payload[field]
    }
  })

  if (payload.owner !== undefined) {
    contact.owner = await resolveOwner({ actingUser: user, requestedOwnerId: payload.owner })
  }

  contact.updatedBy = user._id

  await runOrThrowConflict(() => contact.save())

  await logContactActivity({
    type: ACTIVITY_TYPES.CONTACT_UPDATED,
    message: `${contact.fullName}'s details were updated.`,
    owner: contact.owner,
    contactId: contact._id,
  })

  return getContactById({ user, contactId: contact._id })
}

export const deleteContact = async ({ user, contactId }) => {
  const contact = await findContactDocOrThrow({ user, contactId })
  await contact.deleteOne()
}

export const getAssignableUsers = async () =>
  User.find({ status: USER_STATUS.ACTIVE }).select('fullName email role').sort({ fullName: 1 })

// ---------------------------------------------------------------------
// Part 7: Contact Photo (the single-image field on Contact itself — see
// Contact.model.js's header comment on photoUrl/photoPublicId. Documents
// and business cards are handled separately in contactFile.service.js.)
// ---------------------------------------------------------------------

export const updateContactPhoto = async ({ user, contactId, file }) => {
  const contact = await findContactDocOrThrow({ user, contactId })
  const previousPublicId = contact.photoPublicId

  // Cloudinary's `folder` groups every asset for this contact together —
  // purely organizational, makes the Cloudinary dashboard readable, has
  // no effect on how the URL is served.
  const uploadResult = await uploadBufferToCloudinary(file.buffer, `crm/contacts/${contact._id}/photo`)

  contact.photoUrl = uploadResult.secure_url
  contact.photoPublicId = uploadResult.public_id
  contact.updatedBy = user._id
  await contact.save()

  // Only after the NEW photo is safely saved do we delete the OLD one —
  // deleting first and having the upload fail would leave the contact
  // with no photo at all instead of just keeping the old one.
  if (previousPublicId) {
    await deleteFromCloudinary(previousPublicId)
  }

  await logContactActivity({
    type: ACTIVITY_TYPES.FILE_UPLOADED,
    message: `${contact.fullName}'s photo was updated.`,
    owner: contact.owner,
    contactId: contact._id,
  })

  return getContactById({ user, contactId: contact._id })
}

// ---------------------------------------------------------------------
// Part 6: Tags
// ---------------------------------------------------------------------

export const addContactTags = async ({ user, contactId, tags }) => {
  const contact = await findContactDocOrThrow({ user, contactId })

  const incoming = tags.map((tag) => tag.trim()).filter(Boolean)
  const newTags = incoming.filter((tag) => !contact.tags.includes(tag))

  if (newTags.length === 0) {
    return getContactById({ user, contactId: contact._id })
  }

  contact.tags.push(...newTags)
  contact.updatedBy = user._id
  await contact.save()

  await logContactActivity({
    type: ACTIVITY_TYPES.TAG_ADDED,
    message: `Tag${newTags.length > 1 ? 's' : ''} added: ${newTags.join(', ')}.`,
    owner: contact.owner,
    contactId: contact._id,
  })

  return getContactById({ user, contactId: contact._id })
}

export const removeContactTag = async ({ user, contactId, tag }) => {
  const contact = await findContactDocOrThrow({ user, contactId })

  if (!contact.tags.includes(tag)) {
    throw ApiError.notFound('This contact does not have that tag.')
  }

  contact.tags = contact.tags.filter((existing) => existing !== tag)
  contact.updatedBy = user._id
  await contact.save()

  await logContactActivity({
    type: ACTIVITY_TYPES.TAG_REMOVED,
    message: `Tag removed: ${tag}.`,
    owner: contact.owner,
    contactId: contact._id,
  })

  return getContactById({ user, contactId: contact._id })
}

// Powers the tag filter dropdown and the "existing tags" autocomplete in
// the tag editor. `.distinct('tags', filter)` asks MongoDB itself for
// every unique value that appears anywhere in the `tags` array across all
// matching contacts — far cheaper than fetching every contact and
// de-duplicating tags in JavaScript.
export const getDistinctTags = async (user) => Contact.distinct('tags', getOwnerFilter(user))

// ---------------------------------------------------------------------
// Part 8: per-contact Activity Timeline
// ---------------------------------------------------------------------

export const getContactActivities = async ({ user, contactId, limit }) => {
  // Confirms the contact exists AND this user is allowed to see it BEFORE
  // returning any activity about it — otherwise this endpoint would be a
  // side door to peek at another user's contact history even though
  // getContactById correctly blocks direct access to the contact itself.
  await findContactDocOrThrow({ user, contactId })

  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20))

  return Activity.find({ contact: contactId }).sort({ createdAt: -1 }).limit(safeLimit).lean()
}

// ---------------------------------------------------------------------
// Part 9: Bulk actions
// ---------------------------------------------------------------------

// The RBAC gate for every bulk action: intersects the requested ids with
// "ids this user is actually allowed to touch". Any id that isn't theirs
// (for a Sales Executive) is silently dropped from the list rather than
// causing the whole request to fail — the response's count tells the
// frontend how many were actually affected, so it can say "8 of 10
// updated" if some were skipped.
const resolveOwnedContactIds = async (user, ids) => {
  const validIds = (ids || []).filter(isValidObjectId)
  if (validIds.length === 0) return []

  const owned = await Contact.find({ _id: { $in: validIds }, ...getOwnerFilter(user) }).select('_id')
  return owned.map((doc) => doc._id)
}

// Bulk actions deliberately do NOT write one Activity document per
// affected contact — a 200-contact bulk update would mean 200 extra
// writes, and it's unclear whose personal feed each one should even
// appear in when contacts belong to different owners. This is a
// conscious scope/performance trade-off, not an oversight.

export const bulkDeleteContacts = async ({ user, ids }) => {
  const ownedIds = await resolveOwnedContactIds(user, ids)
  if (ownedIds.length === 0) return { affectedCount: 0 }

  const result = await Contact.deleteMany({ _id: { $in: ownedIds } })
  return { affectedCount: result.deletedCount }
}

export const bulkAssignOwner = async ({ user, ids, ownerId }) => {
  const ownedIds = await resolveOwnedContactIds(user, ids)
  if (ownedIds.length === 0) return { affectedCount: 0 }

  // Still goes through resolveOwner — a Sales Executive bulk-"reassigning"
  // can only ever land on themselves, same as a single update.
  const resolvedOwner = await resolveOwner({ actingUser: user, requestedOwnerId: ownerId })

  const result = await Contact.updateMany(
    { _id: { $in: ownedIds } },
    { $set: { owner: resolvedOwner, updatedBy: user._id } },
  )
  return { affectedCount: result.modifiedCount }
}

export const bulkUpdateStatus = async ({ user, ids, status }) => {
  const ownedIds = await resolveOwnedContactIds(user, ids)
  if (ownedIds.length === 0) return { affectedCount: 0 }

  const result = await Contact.updateMany({ _id: { $in: ownedIds } }, { $set: { status, updatedBy: user._id } })
  return { affectedCount: result.modifiedCount }
}

export const bulkAddTags = async ({ user, ids, tags }) => {
  const ownedIds = await resolveOwnedContactIds(user, ids)
  if (ownedIds.length === 0) return { affectedCount: 0 }

  const cleanTags = tags.map((tag) => tag.trim()).filter(Boolean)

  // $addToSet + $each adds only the tags a contact doesn't already have,
  // for every matched contact, in ONE database round trip — the bulk
  // equivalent of addContactTags's de-duplication above, done by MongoDB
  // itself instead of looping and querying per contact.
  const result = await Contact.updateMany(
    { _id: { $in: ownedIds } },
    { $addToSet: { tags: { $each: cleanTags } }, $set: { updatedBy: user._id } },
  )
  return { affectedCount: result.modifiedCount }
}
