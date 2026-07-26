import { useCallback, useEffect, useState } from 'react'
import * as contactService from '../services/contactService.js'
import { handleApiError } from '../utils/handleApiError.js'
import { showSuccess } from '../utils/toast.js'
import { triggerDashboardRefresh } from '../utils/dashboardEvents.js'

const DEFAULT_META = { page: 1, limit: 10, total: 0, totalPages: 1 }

// See useContactsData.js's Phase 5B version for the "why _id -> id" — same
// reasoning still applies, ContactRow/ContactCard still read `contact.id`.
const normalizeContact = (contact) => ({ ...contact, id: contact._id })

// Phase 5C: search/filter/sort/pagination now happen on the SERVER (Parts
// 1-4) — `params` (built by ContactsListPage from its toolbar/filter-panel
// state) is sent straight to GET /contacts, and this hook refetches
// whenever it changes. This REPLACES Phase 5B's "fetch up to 100, filter
// in JS" approach entirely.
export function useContactsData(params) {
  const [contacts, setContacts] = useState([])
  const [meta, setMeta] = useState(DEFAULT_META)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // Assignable users (for the owner filter/dropdown) and existing tags
  // (for the tag filter/autocomplete) change far less often than the
  // contact list itself — fetched once on mount, not on every
  // search/filter/page change, to avoid two extra requests per keystroke.
  const [assignableUsers, setAssignableUsers] = useState([])
  const [availableTags, setAvailableTags] = useState([])

  // `params` is a plain object literal that ContactsListPage recreates on
  // every render — even with identical contents, `{} !== {}` in
  // JavaScript, so using `params` directly as a useCallback/useEffect
  // dependency would refetch on every render, including ones the params
  // didn't actually change. JSON.stringify turns it into a stable string
  // that only changes when its actual VALUES change — a common fix for
  // this exact "object identity" gotcha.
  const paramsKey = JSON.stringify(params)

  const fetchContacts = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const response = await contactService.getContacts(params)
      setContacts(response.data.contacts.map(normalizeContact))
      setMeta(response.data.meta)
    } catch (err) {
      setError(handleApiError(err, 'Could not load contacts.'))
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey])

  useEffect(() => {
    fetchContacts()
  }, [fetchContacts])

  const fetchSupportingData = useCallback(async () => {
    try {
      const [usersRes, tagsRes] = await Promise.all([contactService.getAssignableUsers(), contactService.getDistinctTags()])
      setAssignableUsers(usersRes.data.users)
      setAvailableTags(tagsRes.data.tags)
    } catch (err) {
      handleApiError(err, 'Could not load filter options.')
    }
  }, [])

  useEffect(() => {
    fetchSupportingData()
  }, [fetchSupportingData])

  // Every mutation below refetches both the contact list AND the
  // supporting data (a brand-new tag typed into the tag editor should
  // immediately show up in the filter panel's tag list too), and pings
  // the dashboard's refresh event so an open Dashboard tab picks up the
  // change (Phase 4B's dashboardEvents.js).
  const refetchAll = useCallback(async () => {
    await Promise.all([fetchContacts(), fetchSupportingData()])
    triggerDashboardRefresh()
  }, [fetchContacts, fetchSupportingData])

  const addContact = useCallback(
    async (payload) => {
      const response = await contactService.createContact(payload)
      await refetchAll()
      return response.data.contact
    },
    [refetchAll],
  )

  const editContact = useCallback(
    async (id, payload) => {
      const response = await contactService.updateContact(id, payload)
      await refetchAll()
      return response.data.contact
    },
    [refetchAll],
  )

  const removeContact = useCallback(
    async (id) => {
      await contactService.deleteContact(id)
      await refetchAll()
    },
    [refetchAll],
  )

  // --- Part 9: Bulk actions --------------------------------------------
  // Each wrapper calls the API, reports how many contacts were actually
  // affected (the backend may have silently skipped ones the caller
  // doesn't own — see contact.service.js's resolveOwnedContactIds), then
  // refreshes.

  const bulkDelete = useCallback(
    async (ids) => {
      const response = await contactService.bulkDeleteContacts(ids)
      showSuccess(`${response.data.affectedCount} contact(s) deleted.`)
      await refetchAll()
    },
    [refetchAll],
  )

  const bulkAssignOwner = useCallback(
    async (ids, ownerId) => {
      const response = await contactService.bulkAssignOwner(ids, ownerId)
      showSuccess(`${response.data.affectedCount} contact(s) reassigned.`)
      await refetchAll()
    },
    [refetchAll],
  )

  const bulkUpdateStatus = useCallback(
    async (ids, status) => {
      const response = await contactService.bulkUpdateStatus(ids, status)
      showSuccess(`${response.data.affectedCount} contact(s) updated.`)
      await refetchAll()
    },
    [refetchAll],
  )

  const bulkAddTags = useCallback(
    async (ids, tags) => {
      const response = await contactService.bulkAddTags(ids, tags)
      showSuccess(`${response.data.affectedCount} contact(s) tagged.`)
      await refetchAll()
    },
    [refetchAll],
  )

  return {
    contacts,
    meta,
    assignableUsers,
    availableTags,
    isLoading,
    error,
    refetch: fetchContacts,
    addContact,
    editContact,
    removeContact,
    bulkDelete,
    bulkAssignOwner,
    bulkUpdateStatus,
    bulkAddTags,
  }
}
