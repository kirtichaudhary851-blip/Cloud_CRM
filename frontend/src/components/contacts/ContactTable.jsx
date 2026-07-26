import { FiUsers } from 'react-icons/fi'
import { ContactRow } from './ContactRow.jsx'
import { EmptyState } from '../common/EmptyState.jsx'

const COLUMNS = ['', '', 'Full Name', 'Email', 'Phone', 'Company', 'Job Title', 'Status', 'Owner', 'Created', 'Actions']

// Desktop/tablet table (item 2 — all 10 columns) — hidden below the `sm:`
// breakpoint in favor of ContactCard.jsx's stacked layout (item 8,
// responsive design). Renders EmptyState (item 6) whenever `contacts` is
// empty, whether that's genuinely zero dummy contacts or just nothing
// matching the current search/filter — same list, same empty message either
// way, decided by whoever computed `contacts` (ContactsListPage.jsx).
//
// Phase 5C (Part 9): a leading checkbox column powers bulk selection.
// `selectedIds`/`onToggleSelect` are plain props (not context) — same
// "component renders, page owns state" split as everywhere else.
export function ContactTable({ contacts, onEdit, onDelete, emptyMessage, selectedIds, onToggleSelect, onToggleSelectAll }) {
  if (contacts.length === 0) {
    return (
      <div className="hidden sm:block">
        <EmptyState icon={FiUsers} title="No contacts found" subtitle={emptyMessage} />
      </div>
    )
  }

  const allSelected = contacts.every((contact) => selectedIds.includes(contact.id))

  return (
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
            <th className="py-2 pr-2 pl-4">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => onToggleSelectAll(contacts.map((contact) => contact.id))}
                aria-label="Select all contacts on this page"
                className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
            </th>
            {COLUMNS.slice(1).map((column, index) => (
              <th key={`${column}-${index}`} className="py-2 pr-4 pl-4 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {contacts.map((contact) => (
            <ContactRow
              key={contact.id}
              contact={contact}
              onEdit={onEdit}
              onDelete={onDelete}
              isSelected={selectedIds.includes(contact.id)}
              onToggleSelect={() => onToggleSelect(contact.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
