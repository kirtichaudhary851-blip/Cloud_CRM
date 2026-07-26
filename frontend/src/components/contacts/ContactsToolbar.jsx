import { FiPlus } from 'react-icons/fi'
import { SearchBar } from '../common/SearchBar.jsx'
import { SortDropdown } from './SortDropdown.jsx'
import { ContactsFilterPanel } from './ContactsFilterPanel.jsx'

// The Contacts list page's whole control row: search, the unified filter
// panel (Part 2 — replaces Phase 5A's single Status-only FilterButton now
// that Status is just one of six combinable filters), sort, and Add
// Contact. "Export" moved into BulkActionsToolbar.jsx (Part 9's "Export
// Selected" is a selection-based action, not a whole-list one) — this
// toolbar no longer has its own Export button.
export function ContactsToolbar({
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  assignableUsers,
  availableTags,
  sort,
  onSortChange,
  onAddContact,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchBar value={search} onChange={onSearchChange} placeholder="Search contacts by name, email, phone, or company..." />

      <div className="flex flex-wrap items-center gap-2">
        <ContactsFilterPanel
          filters={filters}
          onChange={onFiltersChange}
          assignableUsers={assignableUsers}
          availableTags={availableTags}
        />
        <SortDropdown value={sort} onChange={onSortChange} />

        <button
          type="button"
          onClick={onAddContact}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          <FiPlus size={15} />
          Add Contact
        </button>
      </div>
    </div>
  )
}
