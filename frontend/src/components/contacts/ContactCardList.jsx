import { FiUsers } from 'react-icons/fi'
import { ContactCard } from './ContactCard.jsx'
import { EmptyState } from '../common/EmptyState.jsx'

// Mobile equivalent of ContactTable.jsx — visible only below the `sm:`
// breakpoint, same empty-state handling, stacked ContactCards instead of
// table rows. Kept as its own file (mirroring ContactTable's role) so
// ContactsListPage.jsx doesn't have to duplicate the breakpoint/empty-state
// logic once for the table and again for the cards.
export function ContactCardList({ contacts, onEdit, onDelete, emptyMessage, selectedIds, onToggleSelect }) {
  if (contacts.length === 0) {
    return (
      <div className="sm:hidden">
        <EmptyState icon={FiUsers} title="No contacts found" subtitle={emptyMessage} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:hidden">
      {contacts.map((contact) => (
        <ContactCard
          key={contact.id}
          contact={contact}
          onEdit={onEdit}
          onDelete={onDelete}
          isSelected={selectedIds.includes(contact.id)}
          onToggleSelect={() => onToggleSelect(contact.id)}
        />
      ))}
    </div>
  )
}
