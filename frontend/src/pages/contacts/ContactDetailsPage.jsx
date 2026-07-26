import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { FiArrowLeft, FiUserX } from 'react-icons/fi'
import { Breadcrumb } from '../../components/common/Breadcrumb.jsx'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { ContactDetails } from '../../components/contacts/ContactDetails.jsx'
import { ContactDetailsSkeleton } from '../../components/contacts/ContactDetailsSkeleton.jsx'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// Phase 5B: looks the contact up with a real `GET /api/v1/contacts/:id`
// call instead of scanning the old dummy array — the backend itself applies
// RBAC scoping (a Sales Executive gets a 404, not this contact's data, for
// anyone else's record), so this page doesn't need to re-check ownership
// itself; it just renders whatever the API returns, or the not-found state
// if the request fails.
export function ContactDetailsPage() {
  const { id } = useParams()
  const [contact, setContact] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // `silent`: Phase 5C's Tags/Photo editors call this again after a
  // successful change so the page reflects the new data — but flashing
  // the WHOLE page back to its skeleton just because one tag was added
  // would be jarring. The initial page load (below) still shows the
  // skeleton; a background refresh after an edit doesn't.
  const fetchContact = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setIsLoading(true)
      try {
        const response = await contactService.getContactById(id)
        setContact(response.data.contact)
      } catch (err) {
        // A 404 (not found / not yours) and a network error both land here —
        // either way there's nothing to show, so the EmptyState below covers
        // both. The toast still tells the user WHY.
        handleApiError(err, 'Could not load this contact.')
        setContact(null)
      } finally {
        if (!silent) setIsLoading(false)
      }
    },
    [id],
  )

  useEffect(() => {
    fetchContact()
  }, [fetchContact])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Breadcrumb
          items={[
            { label: 'Dashboard', path: ROUTE_PATHS.HOME },
            { label: 'Contacts', path: ROUTE_PATHS.CONTACTS },
            { label: contact ? contact.fullName : 'Not found' },
          ]}
        />
        <Link
          to={ROUTE_PATHS.CONTACTS}
          className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600"
        >
          <FiArrowLeft size={14} />
          Back to Contacts
        </Link>
      </div>

      {isLoading ? (
        <ContactDetailsSkeleton />
      ) : contact ? (
        <ContactDetails contact={contact} onContactChange={() => fetchContact({ silent: true })} />
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <EmptyState
            icon={FiUserX}
            title="Contact not found"
            subtitle="This contact may have been deleted, or you don't have access to it."
          />
        </div>
      )}
    </div>
  )
}
