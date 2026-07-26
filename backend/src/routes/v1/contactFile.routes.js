import { Router } from 'express'
import { listContactFilesHandler, createContactFileHandler, deleteContactFileHandler } from '../../controllers/contactFile.controller.js'
import { validate } from '../../middlewares/validate.middleware.js'
import { validateContactFileInput } from '../../validations/contactFile.validation.js'
import { uploadContactDocument } from '../../middlewares/upload.middleware.js'

// Nested under /contacts/:contactId/files — same mergeParams reasoning as
// note.routes.js.
const router = Router({ mergeParams: true })

router.get('/', listContactFilesHandler)
// Order matters here: multer (uploadContactDocument) must run BEFORE
// validate() — multer is what actually parses the multipart/form-data
// body and populates req.body.fileType in the first place. Validating
// first would always see an empty body and reject every upload.
router.post('/', uploadContactDocument, validate(validateContactFileInput), createContactFileHandler)
router.delete('/:fileId', deleteContactFileHandler)

export default router
