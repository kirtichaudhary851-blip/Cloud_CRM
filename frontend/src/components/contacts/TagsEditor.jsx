import { useCallback, useEffect, useState } from 'react'
import { FiTag, FiX, FiPlus } from 'react-icons/fi'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { showSuccess } from '../../utils/toast.js'

// A handful of common starting points, shown alongside whatever tags
// already exist elsewhere in the system — Part 6's own examples (Hot
// Lead, Cold Lead, VIP, Follow-Up, Customer), so a brand new CRM install
// with zero tags yet still has sensible one-click suggestions.
const SUGGESTED_TAGS = ['Hot Lead', 'Cold Lead', 'VIP', 'Follow-Up', 'Customer']

// Part 6: Create/Assign/Remove Tags on ONE contact. "Create" here means
// typing any string that doesn't already exist — there's no separate Tag
// entity to create first (see contact.service.js's header comment on why
// tags are a plain string array, not their own collection). Fetches its
// own "existing tags across the CRM" list (for suggestions) via GET
// /contacts/tags — self-contained, the same way NotesSection/
// ContactFilesSection fetch their own data rather than relying on
// ContactDetailsPage to gather everything up front.
export function TagsEditor({ contact, onChanged }) {
  const [newTag, setNewTag] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [availableTags, setAvailableTags] = useState([])

  const fetchAvailableTags = useCallback(async () => {
    try {
      const response = await contactService.getDistinctTags()
      setAvailableTags(response.data.tags)
    } catch {
      // Non-critical — suggestions just won't show if this fails.
    }
  }, [])

  useEffect(() => {
    fetchAvailableTags()
  }, [fetchAvailableTags])

  const suggestions = [...new Set([...SUGGESTED_TAGS, ...availableTags])].filter((tag) => !contact.tags.includes(tag))

  const addTag = async (tag) => {
    const trimmed = tag.trim()
    if (!trimmed || contact.tags.includes(trimmed)) return

    setIsSubmitting(true)
    try {
      await contactService.addContactTags(contact._id, [trimmed])
      setNewTag('')
      showSuccess(`Tag "${trimmed}" added.`)
      onChanged?.()
    } catch (err) {
      handleApiError(err, 'Could not add tag.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeTag = async (tag) => {
    try {
      await contactService.removeContactTag(contact._id, tag)
      showSuccess(`Tag "${tag}" removed.`)
      onChanged?.()
    } catch (err) {
      handleApiError(err, 'Could not remove tag.')
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
        <FiTag size={14} />
        Tags
      </h2>

      <div className="mt-3 flex flex-wrap gap-2">
        {contact.tags.length === 0 && <p className="text-sm text-gray-400">No tags yet.</p>}
        {contact.tags.map((tag) => (
          <span key={tag} className="flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`} className="hover:text-danger-600">
              <FiX size={11} />
            </button>
          </span>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          addTag(newTag)
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={newTag}
          onChange={(event) => setNewTag(event.target.value)}
          placeholder="Type a new tag..."
          className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
        />
        <button
          type="submit"
          disabled={isSubmitting || !newTag.trim()}
          className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiPlus size={13} />
          Add
        </button>
      </form>

      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.slice(0, 8).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addTag(tag)}
              className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-500 transition hover:border-primary-300 hover:text-primary-600"
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
