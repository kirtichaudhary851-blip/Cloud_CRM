import { useCallback, useEffect, useState } from 'react'
import { FiEdit2, FiTrash2, FiFileText } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext.jsx'
import { Skeleton } from '../common/Skeleton.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { showSuccess } from '../../utils/toast.js'
import { formatDateTime } from '../../utils/formatDate.js'

// One note in the list — shows Author + Date + Time (Part 5's spec) via
// `note.author.fullName` + formatDateTime(note.createdAt). Edit/Delete only
// render for the note's own author (the backend enforces this too — see
// note.service.js's assertCanModifyNote — this is just hiding buttons the
// server would reject anyway).
function NoteItem({ note, currentUserId, onEdit, onDelete }) {
  const isAuthor = note.author?._id === currentUserId

  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-gray-700">{note.author?.fullName ?? 'Unknown'}</p>
          <p className="text-xs text-gray-400">{formatDateTime(note.createdAt)}</p>
        </div>
        {isAuthor && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(note)}
              aria-label="Edit note"
              className="flex h-6 w-6 items-center justify-center rounded text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            >
              <FiEdit2 size={12} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(note)}
              aria-label="Delete note"
              className="flex h-6 w-6 items-center justify-center rounded text-gray-400 hover:bg-danger-500/10 hover:text-danger-600"
            >
              <FiTrash2 size={12} />
            </button>
          </div>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{note.content}</p>
    </div>
  )
}

// Part 5: Add/Edit/Delete Notes + View Notes History. "History" here IS
// the list itself, newest first — every note ever added to this contact,
// each permanently attributed to its author and timestamp; editing a note
// changes its content but the createdAt/author trail stays intact.
export function NotesSection({ contactId, onChanged }) {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [draft, setDraft] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [editDraft, setEditDraft] = useState('')

  const fetchNotes = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await contactService.getContactNotes(contactId)
      setNotes(response.data.notes)
    } catch (err) {
      handleApiError(err, 'Could not load notes.')
    } finally {
      setIsLoading(false)
    }
  }, [contactId])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const handleAddNote = async (event) => {
    event.preventDefault()
    if (!draft.trim()) return

    setIsSubmitting(true)
    try {
      await contactService.addContactNote(contactId, draft.trim())
      setDraft('')
      showSuccess('Note added.')
      await fetchNotes()
      onChanged?.()
    } catch (err) {
      handleApiError(err, 'Could not add note.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveEdit = async (event) => {
    event.preventDefault()
    if (!editDraft.trim()) return

    try {
      await contactService.updateContactNote(contactId, editingNote._id, editDraft.trim())
      setEditingNote(null)
      showSuccess('Note updated.')
      await fetchNotes()
    } catch (err) {
      handleApiError(err, 'Could not update note.')
    }
  }

  const handleDelete = async (note) => {
    try {
      await contactService.deleteContactNote(contactId, note._id)
      showSuccess('Note deleted.')
      await fetchNotes()
    } catch (err) {
      handleApiError(err, 'Could not delete note.')
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
        <FiFileText size={14} />
        Notes
      </h2>

      <form onSubmit={handleAddNote} className="mt-3 flex flex-col gap-2">
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={2}
          placeholder="Add a note..."
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary-500"
        />
        <button
          type="submit"
          disabled={isSubmitting || !draft.trim()}
          className="self-end rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Adding...' : 'Add Note'}
        </button>
      </form>

      <div className="mt-4 flex flex-col gap-2">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, index) => <Skeleton key={index} className="h-16 rounded-xl" />)
        ) : notes.length === 0 ? (
          <EmptyState icon={FiFileText} title="No notes yet" subtitle="Add the first note about this contact." />
        ) : (
          notes.map((note) =>
            editingNote?._id === note._id ? (
              <form key={note._id} onSubmit={handleSaveEdit} className="flex flex-col gap-2 rounded-xl border border-primary-200 bg-primary-50/40 p-3">
                <textarea
                  value={editDraft}
                  onChange={(event) => setEditDraft(event.target.value)}
                  rows={2}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEditingNote(null)} className="text-xs font-medium text-gray-500 hover:text-gray-700">
                    Cancel
                  </button>
                  <button type="submit" className="rounded-lg bg-primary-600 px-3 py-1 text-xs font-medium text-white hover:bg-primary-700">
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <NoteItem
                key={note._id}
                note={note}
                currentUserId={user?._id}
                onEdit={(target) => {
                  setEditingNote(target)
                  setEditDraft(target.content)
                }}
                onDelete={handleDelete}
              />
            ),
          )
        )}
      </div>
    </section>
  )
}
