import { Note } from '../models/Note.model.js'
import { Activity } from '../models/Activity.model.js'
import { ApiError } from '../utils/ApiError.js'
import { isValidObjectId } from '../validations/validators.js'
import { ROLES } from '../constants/roles.js'
import { ACTIVITY_TYPES } from '../constants/activityTypes.js'
import { findContactDocOrThrow } from './contact.service.js'

// Only a note's own author, or an Admin, may edit/delete it — even though
// Admin/Sales Manager can both SEE every note on a contact they have
// access to, seeing a colleague's note is not the same as being allowed to
// rewrite it. This mirrors why resolveOwner in contact.service.js treats
// "can view" and "can modify" as separate questions.
const assertCanModifyNote = (user, note) => {
  const isAuthor = String(note.author) === String(user._id)
  if (!isAuthor && user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden('You can only edit or delete your own notes.')
  }
}

export const getContactNotes = async ({ user, contactId }) => {
  // Confirms the contact exists AND this user can access it BEFORE
  // returning any notes about it — a Sales Executive can't read another
  // executive's notes just by guessing a contact id.
  await findContactDocOrThrow({ user, contactId })

  return Note.find({ contact: contactId })
    .sort({ createdAt: -1 }) // newest first — "View Notes History" (Part 5)
    .populate('author', 'fullName')
}

export const addContactNote = async ({ user, contactId, content }) => {
  const contact = await findContactDocOrThrow({ user, contactId })

  const note = await Note.create({ contact: contactId, author: user._id, content })

  await Activity.create({
    type: ACTIVITY_TYPES.NOTE_ADDED,
    message: `A note was added to ${contact.fullName}.`,
    owner: contact.owner,
    contact: contact._id,
  })

  return note.populate('author', 'fullName')
}

const findNoteOrThrow = async ({ user, contactId, noteId }) => {
  if (!isValidObjectId(noteId)) {
    throw ApiError.badRequest('Invalid note id.')
  }

  // Confirms contact access first — same reasoning as getContactNotes.
  await findContactDocOrThrow({ user, contactId })

  const note = await Note.findOne({ _id: noteId, contact: contactId })
  if (!note) {
    throw ApiError.notFound('Note not found.')
  }

  return note
}

export const updateContactNote = async ({ user, contactId, noteId, content }) => {
  const note = await findNoteOrThrow({ user, contactId, noteId })
  assertCanModifyNote(user, note)

  note.content = content
  await note.save()

  return note.populate('author', 'fullName')
}

export const deleteContactNote = async ({ user, contactId, noteId }) => {
  const note = await findNoteOrThrow({ user, contactId, noteId })
  assertCanModifyNote(user, note)

  await note.deleteOne()
}
