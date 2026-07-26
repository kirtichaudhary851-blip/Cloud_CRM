import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { getContactNotes, addContactNote, updateContactNote, deleteContactNote } from '../services/note.service.js'

// req.params.contactId comes from the PARENT router (contact.routes.js
// mounts this router at '/:contactId/notes') — only visible here because
// note.routes.js creates its Router with { mergeParams: true }.

export const listNotesHandler = asyncHandler(async (req, res) => {
  const notes = await getContactNotes({ user: req.user, contactId: req.params.contactId })
  new ApiResponse(HTTP_STATUS.OK, { notes }, 'Notes fetched successfully.').send(res)
})

export const createNoteHandler = asyncHandler(async (req, res) => {
  const note = await addContactNote({ user: req.user, contactId: req.params.contactId, content: req.body.content })
  new ApiResponse(HTTP_STATUS.CREATED, { note }, 'Note added successfully.').send(res)
})

export const updateNoteHandler = asyncHandler(async (req, res) => {
  const note = await updateContactNote({
    user: req.user,
    contactId: req.params.contactId,
    noteId: req.params.noteId,
    content: req.body.content,
  })
  new ApiResponse(HTTP_STATUS.OK, { note }, 'Note updated successfully.').send(res)
})

export const deleteNoteHandler = asyncHandler(async (req, res) => {
  await deleteContactNote({ user: req.user, contactId: req.params.contactId, noteId: req.params.noteId })
  new ApiResponse(HTTP_STATUS.OK, null, 'Note deleted successfully.').send(res)
})
