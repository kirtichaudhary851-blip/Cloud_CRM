import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { ApiError } from '../utils/ApiError.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import {
  createContact,
  getAllContacts,
  getContactById,
  updateContact,
  deleteContact,
  getAssignableUsers,
  addContactTags,
  removeContactTag,
  getDistinctTags,
  getContactActivities,
  bulkDeleteContacts,
  bulkAssignOwner,
  bulkUpdateStatus,
  bulkAddTags,
  updateContactPhoto,
} from '../services/contact.service.js'

// Controllers only read the request and send the response — identical split
// to dashboard.controller.js/user.controller.js. All the actual logic
// (RBAC, validation, duplicate-email handling) lives in contact.service.js.

export const createContactHandler = asyncHandler(async (req, res) => {
  const contact = await createContact({ actingUser: req.user, payload: req.body })
  new ApiResponse(HTTP_STATUS.CREATED, { contact }, 'Contact created successfully.').send(res)
})

export const listContactsHandler = asyncHandler(async (req, res) => {
  const { contacts, meta } = await getAllContacts({ user: req.user, query: req.query })
  new ApiResponse(HTTP_STATUS.OK, { contacts, meta }, 'Contacts fetched successfully.').send(res)
})

export const getContactHandler = asyncHandler(async (req, res) => {
  const contact = await getContactById({ user: req.user, contactId: req.params.id })
  new ApiResponse(HTTP_STATUS.OK, { contact }, 'Contact fetched successfully.').send(res)
})

export const updateContactHandler = asyncHandler(async (req, res) => {
  const contact = await updateContact({ user: req.user, contactId: req.params.id, payload: req.body })
  new ApiResponse(HTTP_STATUS.OK, { contact }, 'Contact updated successfully.').send(res)
})

export const deleteContactHandler = asyncHandler(async (req, res) => {
  await deleteContact({ user: req.user, contactId: req.params.id })
  new ApiResponse(HTTP_STATUS.OK, null, 'Contact deleted successfully.').send(res)
})

export const listAssignableUsersHandler = asyncHandler(async (req, res) => {
  const users = await getAssignableUsers()
  new ApiResponse(HTTP_STATUS.OK, { users }, 'Assignable users fetched successfully.').send(res)
})

// --- Part 6: Tags ---------------------------------------------------

export const addContactTagsHandler = asyncHandler(async (req, res) => {
  const contact = await addContactTags({ user: req.user, contactId: req.params.id, tags: req.body.tags })
  new ApiResponse(HTTP_STATUS.OK, { contact }, 'Tags added successfully.').send(res)
})

export const removeContactTagHandler = asyncHandler(async (req, res) => {
  const contact = await removeContactTag({ user: req.user, contactId: req.params.id, tag: req.params.tag })
  new ApiResponse(HTTP_STATUS.OK, { contact }, 'Tag removed successfully.').send(res)
})

export const listDistinctTagsHandler = asyncHandler(async (req, res) => {
  const tags = await getDistinctTags(req.user)
  new ApiResponse(HTTP_STATUS.OK, { tags }, 'Tags fetched successfully.').send(res)
})

// --- Part 8: per-contact Activity Timeline ---------------------------

export const listContactActivitiesHandler = asyncHandler(async (req, res) => {
  const activities = await getContactActivities({ user: req.user, contactId: req.params.id, limit: req.query.limit })
  new ApiResponse(HTTP_STATUS.OK, { activities }, 'Contact activities fetched successfully.').send(res)
})

// --- Part 7: Contact Photo --------------------------------------------

export const uploadContactPhotoHandler = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No photo file was provided.')
  }
  const contact = await updateContactPhoto({ user: req.user, contactId: req.params.id, file: req.file })
  new ApiResponse(HTTP_STATUS.OK, { contact }, 'Contact photo updated successfully.').send(res)
})

// --- Part 9: Bulk actions ---------------------------------------------

export const bulkDeleteContactsHandler = asyncHandler(async (req, res) => {
  const result = await bulkDeleteContacts({ user: req.user, ids: req.body.ids })
  new ApiResponse(HTTP_STATUS.OK, result, `${result.affectedCount} contact(s) deleted.`).send(res)
})

export const bulkAssignOwnerHandler = asyncHandler(async (req, res) => {
  const result = await bulkAssignOwner({ user: req.user, ids: req.body.ids, ownerId: req.body.ownerId })
  new ApiResponse(HTTP_STATUS.OK, result, `${result.affectedCount} contact(s) reassigned.`).send(res)
})

export const bulkUpdateStatusHandler = asyncHandler(async (req, res) => {
  const result = await bulkUpdateStatus({ user: req.user, ids: req.body.ids, status: req.body.status })
  new ApiResponse(HTTP_STATUS.OK, result, `${result.affectedCount} contact(s) updated.`).send(res)
})

export const bulkAddTagsHandler = asyncHandler(async (req, res) => {
  const result = await bulkAddTags({ user: req.user, ids: req.body.ids, tags: req.body.tags })
  new ApiResponse(HTTP_STATUS.OK, result, `${result.affectedCount} contact(s) tagged.`).send(res)
})
