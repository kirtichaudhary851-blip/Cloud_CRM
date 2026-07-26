import { useEffect, useMemo, useState } from 'react'
import { FiBriefcase } from 'react-icons/fi'
import { Breadcrumb } from '../../components/common/Breadcrumb.jsx'
import { Pagination } from '../../components/common/Pagination.jsx'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { ConfirmDialog } from '../../components/common/ConfirmDialog.jsx'
import { CompaniesToolbar } from '../../components/companies/CompaniesToolbar.jsx'
import { CompanyTable } from '../../components/companies/CompanyTable.jsx'
import { CompanyCardList } from '../../components/companies/CompanyCardList.jsx'
import { CompanyTableSkeleton } from '../../components/companies/CompanyTableSkeleton.jsx'
import { CompanyCardSkeleton } from '../../components/companies/CompanyCardSkeleton.jsx'
import { CompanyFormModal } from '../../components/companies/CompanyFormModal.jsx'
import { DUMMY_COMPANIES } from '../../constants/dummyCompanies.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'
import { debounce } from '../../utils/debounce.js'
import { showInfo } from '../../utils/toast.js'

const PAGE_SIZE = 6
const SEARCH_DEBOUNCE_MS = 400
const INITIAL_LOAD_DELAY_MS = 500

// Phase 6A: there is no backend yet, so `companies` is seeded ONCE from the
// dummy dataset and never mutated — Add/Edit/Delete below only simulate the
// interaction (open a modal/dialog, show a toast) without touching this
// array. Search/Filter/Sort/Pagination, on the other hand, DO run for real,
// just entirely in the browser with plain JS array methods — no axios, no
// MongoDB, nothing that qualifies as backend "CRUD logic". Phase 6B swaps
// this local array for real GET/POST/PUT/DELETE calls through a
// companyService.js, following the exact same pattern Contacts used going
// from Phase 5A to 5B.
export function CompaniesListPage() {
  const [companies] = useState(DUMMY_COMPANIES)
  const [isLoading, setIsLoading] = useState(true)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState([])
  const [sort, setSort] = useState('createdAt-desc')
  const [page, setPage] = useState(1)

  const [formModal, setFormModal] = useState({ isOpen: false, mode: 'add', company: undefined })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingCompany, setDeletingCompany] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Simulates the "first load" a real API call would need, purely so the
  // skeleton loaders (item 7) have something to show — there is no request
  // actually in flight.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), INITIAL_LOAD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  // Same debounce pattern as ContactsListPage.jsx: typing updates
  // `searchInput` (what the box displays) immediately, but `debouncedSearch`
  // (what actually filters the list) only updates 400ms after the user
  // pauses typing, so every keystroke doesn't re-run the filter.
  const debouncedSetSearch = useMemo(() => debounce((value) => setDebouncedSearch(value), SEARCH_DEBOUNCE_MS), [])

  const handleSearchChange = (value) => {
    setSearchInput(value)
    debouncedSetSearch(value)
    setPage(1)
  }

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value)
    setPage(1)
  }

  const handleSortChange = (value) => {
    setSort(value)
    setPage(1)
  }

  // The whole Part-1-4 pipeline, recomputed only when an input actually
  // changes (useMemo) instead of on every render: filter by search text and
  // status checkboxes, then sort, then slice out the current page.
  const filteredCompanies = useMemo(() => {
    const search = debouncedSearch.trim().toLowerCase()

    return companies.filter((company) => {
      const matchesSearch =
        search === '' ||
        company.name.toLowerCase().includes(search) ||
        company.email.toLowerCase().includes(search) ||
        company.city.toLowerCase().includes(search)
      const matchesStatus = statusFilter.length === 0 || statusFilter.includes(company.status)
      return matchesSearch && matchesStatus
    })
  }, [companies, debouncedSearch, statusFilter])

  const sortedCompanies = useMemo(() => {
    const [field, order] = sort.split('-')
    const direction = order === 'asc' ? 1 : -1

    return [...filteredCompanies].sort((a, b) => {
      if (field === 'name') return a.name.localeCompare(b.name) * direction
      if (field === 'createdAt') return (new Date(a.createdAt) - new Date(b.createdAt)) * direction
      // totalDeals / totalContacts are plain numbers.
      return (a[field] - b[field]) * direction
    })
  }, [filteredCompanies, sort])

  const totalPages = Math.max(1, Math.ceil(sortedCompanies.length / PAGE_SIZE))
  const paginatedCompanies = sortedCompanies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openAddModal = () => setFormModal({ isOpen: true, mode: 'add', company: undefined })
  const openEditModal = (company) => setFormModal({ isOpen: true, mode: 'edit', company })
  const closeFormModal = () => setFormModal((prev) => ({ ...prev, isOpen: false }))

  // Phase 6A stub: no real create/update happens here (see the file-level
  // comment above) — this only proves out the modal's open/close/loading UX
  // so Phase 6B can drop a real API call in without touching any markup.
  const handleFormSubmit = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      closeFormModal()
      showInfo(
        formModal.mode === 'edit'
          ? 'Changes captured (UI only) — real saving arrives in Phase 6B.'
          : 'Company details captured (UI only) — real saving arrives in Phase 6B.',
      )
    }, 500)
  }

  // Phase 6A stub: no real deletion happens here either — see above.
  const handleDeleteConfirmed = () => {
    setIsDeleting(true)
    setTimeout(() => {
      setIsDeleting(false)
      setDeletingCompany(null)
      showInfo('Delete confirmed (UI only) — real deletion arrives in Phase 6B.')
    }, 500)
  }

  const isFiltered = debouncedSearch.trim() !== '' || statusFilter.length > 0
  const noMatchesMessage = isFiltered
    ? 'Try a different search term or clear your filters.'
    : 'Get started by adding your first company.'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Breadcrumb items={[{ label: 'Dashboard', path: ROUTE_PATHS.HOME }, { label: 'Companies' }]} />
        <h1 className="mt-1 text-lg font-semibold text-gray-900">Companies</h1>
        <p className="text-sm text-gray-500">Every organization you're doing business with, in one place.</p>
      </div>

      <CompaniesToolbar
        search={searchInput}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        sort={sort}
        onSortChange={handleSortChange}
        onAddCompany={openAddModal}
      />

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        {isLoading ? (
          <>
            <CompanyTableSkeleton />
            <CompanyCardSkeleton />
          </>
        ) : sortedCompanies.length === 0 ? (
          <EmptyState
            icon={FiBriefcase}
            title={isFiltered ? 'No companies found' : 'No companies yet'}
            subtitle={noMatchesMessage}
            action={
              !isFiltered && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Add Company
                </button>
              )
            }
          />
        ) : (
          <>
            <CompanyTable companies={paginatedCompanies} onEdit={openEditModal} onDelete={setDeletingCompany} emptyMessage={noMatchesMessage} />
            <CompanyCardList companies={paginatedCompanies} onEdit={openEditModal} onDelete={setDeletingCompany} emptyMessage={noMatchesMessage} />
          </>
        )}
      </section>

      {!isLoading && sortedCompanies.length > 0 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      <CompanyFormModal
        isOpen={formModal.isOpen}
        mode={formModal.mode}
        company={formModal.company}
        isSubmitting={isSubmitting}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCompany)}
        onClose={() => !isDeleting && setDeletingCompany(null)}
        onConfirm={handleDeleteConfirmed}
        title="Delete company"
        message={deletingCompany ? `Are you sure you want to delete ${deletingCompany.name}? This can't be undone.` : ''}
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete'}
        isDanger
      />
    </div>
  )
}
