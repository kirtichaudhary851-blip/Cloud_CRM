import { Router } from 'express'
import {
  createContactHandler,
  listContactsHandler,
  getContactHandler,
  updateContactHandler,
  deleteContactHandler,
  listAssignableUsersHandler,
  addContactTagsHandler,
  removeContactTagHandler,
  listDistinctTagsHandler,
  listContactActivitiesHandler,
  uploadContactPhotoHandler,
  bulkDeleteContactsHandler,
  bulkAssignOwnerHandler,
  bulkUpdateStatusHandler,
  bulkAddTagsHandler,
} from '../../controllers/contact.controller.js'
import { validate } from '../../middlewares/validate.middleware.js'
import {
  validateCreateContactInput,
  validateUpdateContactInput,
  validateTagsInput,
  validateBulkDeleteInput,
  validateBulkAssignOwnerInput,
  validateBulkUpdateStatusInput,
  validateBulkAddTagsInput,
} from '../../validations/contact.validation.js'
import { verifyJWT } from '../../middlewares/auth.middleware.js'
import { uploadContactPhoto } from '../../middlewares/upload.middleware.js'
import noteRoutes from './note.routes.js'
import contactFileRoutes from './contactFile.routes.js'

const router = Router()

// Same pattern as dashboard.routes.js: every role needs SOME access to
// Contacts, so there's no authorizeRoles() gate here. "Admin sees
// everything / Sales Executive sees only own contacts" is enforced inside
// contact.service.js via getOwnerFilter.
router.use(verifyJWT)

// Nested resources — every note/file route below is implicitly scoped to
// a single contact via :contactId in its own router. Mounted here (not
// listed as flat top-level routes) so the URL itself reads as the
// relationship: /contacts/:contactId/notes, /contacts/:contactId/files.
router.use('/:contactId/notes', noteRoutes)
router.use('/:contactId/files', contactFileRoutes)

// --- Literal paths BEFORE any '/:id' route -----------------------------
// Express matches top-to-bottom; '/:id' would otherwise treat segments
// like "assignable-users" or "tags" as if they were an :id value.
router.get('/assignable-users', listAssignableUsersHandler)
router.get('/tags', listDistinctTagsHandler)

router.post('/bulk/delete', validate(validateBulkDeleteInput), bulkDeleteContactsHandler)
router.post('/bulk/assign-owner', validate(validateBulkAssignOwnerInput), bulkAssignOwnerHandler)
router.post('/bulk/update-status', validate(validateBulkUpdateStatusInput), bulkUpdateStatusHandler)
router.post('/bulk/add-tags', validate(validateBulkAddTagsInput), bulkAddTagsHandler)

// --- Core CRUD -----------------------------------------------------------
router.post('/', validate(validateCreateContactInput), createContactHandler)
router.get('/', listContactsHandler)
router.get('/:id', getContactHandler)
router.put('/:id', validate(validateUpdateContactInput), updateContactHandler)
router.delete('/:id', deleteContactHandler)

// --- Per-contact sub-resources that aren't their own nested router -----
router.post('/:id/tags', validate(validateTagsInput), addContactTagsHandler)
router.delete('/:id/tags/:tag', removeContactTagHandler)
router.get('/:id/activities', listContactActivitiesHandler)
router.post('/:id/photo', uploadContactPhoto, uploadContactPhotoHandler)

export default router
