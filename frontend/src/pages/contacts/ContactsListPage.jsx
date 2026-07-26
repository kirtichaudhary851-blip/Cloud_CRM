import { useEffect, useMemo, useState } from 'react'
import { FiUsers } from 'react-icons/fi'
import { Breadcrumb } from '../../components/common/Breadcrumb.jsx'
import { Pagination } from '../../components/common/Pagination.jsx'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx'
import { ContactsToolbar } from '../../components/contacts/ContactsToolbar.jsx'
import { BulkActionsToolbar } from '../../components/contacts/BulkActionsToolbar.jsx'
import { ContactTable } from '../../components/contacts/ContactTable.jsx'
import { ContactCardList } from '../../components/contacts/ContactCardList.jsx'
import { ContactTableSkeleton } from '../../components/contacts/ContactTableSkeleton.jsx'
import { ContactCardSkeleton } from '../../components/contacts/ContactCardSkeleton.jsx'
import { ContactFormModal } from '../../components/contacts/ContactFormModal.jsx'
import { useContactsData } from '../../hooks/useContactsData.js'
import { debounce } from '../../utils/debounce.js'
import { showSuccess } from '../../utils/toast.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { exportContactsToCsv } from '../../utils/exportContactsCsv.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

const PAGE_SIZE = 10
const DEFAULT_FILTERS = { status: [], leadSource: [], owner: [], tags: [], company: '', dateFrom: '', dateTo: '' }
const SEARCH_DEBOUNCE_MS = 400

const toFormValues = (contact) => ({
  id: contact.id,
  firstName: contact.firstName,
  lastName: contact.lastName,
  email: contact.email,
  phone: contact.phone,
  company: contact.company,
  jobTitle: contact.jobTitle,
  leadSource: contact.leadSource,
  status: contact.status,
  owner: contact.owner?._id ?? '',
  notes: contact.notes,
})

// Phase 5C: Parts 1-4 (search/filter/sort/pagination) all live here as
// plain page-level state that gets bundled into ONE params object and
// handed to useContactsData, which refetches from the server whenever it
// changes. Part 9 (bulk actions) adds selection state on top.
export function ContactsListPage() {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sort, setSort] = useState('createdAt-desc')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])

  const [formModal, setFormModal] = useState({ isOpen: false, mode: 'add', contact: undefined })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingContact, setDeletingContact] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false)
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)

  // Part 1: real-time-FEELING search without an API call on every
  // keystroke. debounce() (from utils/debounce.js) waits until the user
  // pauses typing for 400ms before it actually updates debouncedSearch —
  // useMemo (not useState) so the SAME debounced function persists across
  // renders instead of a fresh one (with its own fresh timer) being
  // created every time this component re-renders.
  const debouncedSetSearch = useMemo(() => debounce((value) => setDebouncedSearch(value), SEARCH_DEBOUNCE_MS), [])

  const handleSearchChange = (value) => {
    setSearchInput(value)
    debouncedSetSearch(value)
    setPage(1)
  }

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters)
    setPage(1)
  }

  const handleSortChange = (value) => {
    setSort(value)
    setPage(1)
  }

  const [sortBy, sortOrder] = sort.split('-')

  // The single object every Part 1-4 control feeds into — this IS the
  // request GET /contacts receives, field for field.
  const params = {
    search: debouncedSearch || undefined,
    status: filters.status,
    leadSource: filters.leadSource,
    owner: filters.owner,
    tags: filters.tags,
    company: filters.company || undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    sortBy,
    sortOrder,
    page,
    limit: PAGE_SIZE,
  }

  const { contacts, meta, assignableUsers, availableTags, isLoading, error, refetch, addContact, editContact, removeContact, bulkDelete, bulkAssignOwner, bulkUpdateStatus, bulkAddTags } =
    useContactsData(params)

  // The result set just changed underneath any previously-checked boxes —
  // clearing selection avoids "bulk delete" silently acting on contacts
  // that scrolled off-screen after a filter/search/page change.
  useEffect(() => {
    setSelectedIds([])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, JSON.stringify(filters), sort])

  const openAddModal = () => setFormModal({ isOpen: true, mode: 'add', contact: undefined })
  const openEditModal = (contact) => setFormModal({ isOpen: true, mode: 'edit', contact: toFormValues(contact) })
  const closeFormModal = () => setFormModal((prev) => ({ ...prev, isOpen: false }))

  const handleFormSubmit = async (formValues) => {
    setIsSubmitting(true)
    try {
      if (formModal.mode === 'edit') {
        await editContact(formModal.contact.id, formValues)
        showSuccess('Contact updated successfully.')
      } else {
        await addContact(formValues)
        showSuccess('Contact added successfully.')
      }
      closeFormModal()
    } catch (err) {
      handleApiError(err, 'Could not save contact.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true)
    try {
      await removeContact(deletingContact.id)
      showSuccess('Contact deleted successfully.')
      setDeletingContact(null)
    } catch (err) {
      handleApiError(err, 'Could not delete contact.')
    } finally {
      setIsDeleting(false)
    }
  }

  // --- Part 9: Bulk actions --------------------------------------------

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const toggleSelectAll = (idsOnPage) => {
    const allSelected = idsOnPage.every((id) => selectedIds.includes(id))
    setSelectedIds((prev) =>
      allSelected ? prev.filter((id) => !idsOnPage.includes(id)) : [...new Set([...prev, ...idsOnPage])],
    )
  }

  const handleBulkDeleteConfirmed = async () => {
    setIsBulkDeleting(true)
    try {
      await bulkDelete(selectedIds)
      setSelectedIds([])
      setIsBulkDeleteOpen(false)
    } catch (err) {
      handleApiError(err, 'Could not delete selected contacts.')
    } finally {
      setIsBulkDeleting(false)
    }
  }

  const handleBulkAssignOwner = async (ownerId) => {
    try {
      await bulkAssignOwner(selectedIds, ownerId)
      setSelectedIds([])
    } catch (err) {
      handleApiError(err, 'Could not reassign selected contacts.')
    }
  }

  const handleBulkUpdateStatus = async (status) => {
    try {
      await bulkUpdateStatus(selectedIds, status)
      setSelectedIds([])
    } catch (err) {
      handleApiError(err, 'Could not update selected contacts.')
    }
  }

  const handleBulkAddTags = async (tags) => {
    try {
      await bulkAddTags(selectedIds, tags)
      setSelectedIds([])
    } catch (err) {
      handleApiError(err, 'Could not tag selected contacts.')
    }
  }

  const handleExportSelected = () => {
    const selectedContacts = contacts.filter((contact) => selectedIds.includes(contact.id))
    exportContactsToCsv(selectedContacts, `contacts-export-${new Date().toISOString().slice(0, 10)}.csv`)
    showSuccess(`Exported ${selectedContacts.length} contact(s).`)
  }

  const isFiltered =
    debouncedSearch.trim() !== '' ||
    filters.status.length > 0 ||
    filters.leadSource.length > 0 ||
    filters.owner.length > 0 ||
    filters.tags.length > 0 ||
    filters.company !== '' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== ''
  const noMatchesMessage = isFiltered
    ? 'Try a different search term or clear your filters.'
    : 'Get started by adding your first contact.'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Breadcrumb items={[{ label: 'Dashboard', path: ROUTE_PATHS.HOME }, { label: 'Contacts' }]} />
        <h1 className="mt-1 text-lg font-semibold text-gray-900">Contacts</h1>
        <p className="text-sm text-gray-500">Every person you're building a relationship with, in one place.</p>
      </div>

      {selectedIds.length > 0 ? (
        <BulkActionsToolbar
          selectedCount={selectedIds.length}
          onClear={() => setSelectedIds([])}
          onDelete={() => setIsBulkDeleteOpen(true)}
          onExport={handleExportSelected}
          onAssignOwner={handleBulkAssignOwner}
          onUpdateStatus={handleBulkUpdateStatus}
          onAddTags={handleBulkAddTags}
          assignableUsers={assignableUsers}
          availableTags={availableTags}
        />
      ) : (
        <ContactsToolbar
          search={searchInput}
          onSearchChange={handleSearchChange}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          assignableUsers={assignableUsers}
          availableTags={availableTags}
          sort={sort}
          onSortChange={handleSortChange}
          onAddContact={openAddModal}
        />
      )}

      {error && !isLoading && (
        <div className="flex items-center justify-between rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
          <span>{error}</span>
          <button type="button" onClick={refetch} className="font-medium underline hover:no-underline">
            Retry
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        {isLoading ? (
          <>
            <ContactTableSkeleton />
            <ContactCardSkeleton />
          </>
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={FiUsers}
            title={isFiltered ? 'No contacts found' : 'No contacts yet'}
            subtitle={noMatchesMessage}
            action={
              !isFiltered && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Add Contact
                </button>
              )
            }
          />
        ) : (
          <>
            <ContactTable
              contacts={contacts}
              onEdit={openEditModal}
              onDelete={setDeletingContact}
              emptyMessage={noMatchesMessage}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
            />
            <ContactCardList
              contacts={contacts}
              onEdit={openEditModal}
              onDelete={setDeletingContact}
              emptyMessage={noMatchesMessage}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
            />
          </>
        )}
      </section>

      {/* Part 4: server-side pagination — page/totalPages come from the
          backend's meta object, not a client-side computed count. */}
      {!isLoading && meta.total > 0 && <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />}

      <ContactFormModal
        isOpen={formModal.isOpen}
        mode={formModal.mode}
        contact={formModal.contact}
        assignableUsers={assignableUsers}
        isSubmitting={isSubmitting}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingContact)}
        onClose={() => !isDeleting && setDeletingContact(null)}
        onConfirm={handleDeleteConfirmed}
        title="Delete contact"
        message={
          deletingContact ? `Are you sure you want to delete ${deletingContact.fullName}? This can't be undone.` : ''
        }
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete'}
        isDanger
      />

      <ConfirmDialog
        isOpen={isBulkDeleteOpen}
        onClose={() => !isBulkDeleting && setIsBulkDeleteOpen(false)}
        onConfirm={handleBulkDeleteConfirmed}
        title="Delete selected contacts"
        message={`Are you sure you want to delete ${selectedIds.length} contact(s)? This can't be undone.`}
        confirmLabel={isBulkDeleting ? 'Deleting...' : 'Delete'}
        isDanger
      />
    </div>
  )
}
