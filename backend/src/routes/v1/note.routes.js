import { Router } from 'express'
import { listNotesHandler, createNoteHandler, updateNoteHandler, deleteNoteHandler } from '../../controllers/note.controller.js'
import { validate } from '../../middlewares/validate.middleware.js'
import { validateNoteInput } from '../../validations/note.validation.js'

// { mergeParams: true } is the one line that makes this a NESTED router
// instead of an isolated one — without it, req.params.contactId would be
// undefined here even though the URL clearly contains it, because by
// default a child router only sees params matched by ITS OWN path
// patterns, not the parent's. verifyJWT already ran in contact.routes.js
// before this router was ever reached, so there's no need to repeat it.
const router = Router({ mergeParams: true })

router.get('/', listNotesHandler)
router.post('/', validate(validateNoteInput), createNoteHandler)
router.put('/:noteId', validate(validateNoteInput), updateNoteHandler)
router.delete('/:noteId', deleteNoteHandler)

export default router
