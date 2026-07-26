import { Link } from 'react-router-dom'
import { FiEye, FiEdit2, FiTrash2, FiMail, FiPhone, FiBriefcase } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// Mobile equivalent of ContactRow.jsx — same data, same actions, stacked
// card instead of a table row. Swapped in below the `sm:` breakpoint (see
// ContactCardList.jsx / ContactTable.jsx) rather than forcing a 9-column
// table into a 375px-wide screen.
export function ContactCard({ contact, onEdit, onDelete, isSelected, onToggleSelect }) {
  const detailsPath = `${ROUTE_PATHS.CONTACTS}/${contact.id}`
  const statusDisplay = CONTACT_STATUS_DISPLAY[contact.status]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            aria-label={`Select ${contact.fullName}`}
            className="h-3.5 w-3.5 shrink-0 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <Link to={detailsPath} className="flex min-w-0 items-center gap-3">
            <Avatar name={contact.fullName} />
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-900">{contact.fullName}</p>
              <p className="truncate text-xs text-gray-500">{contact.jobTitle}</p>
            </div>
          </Link>
        </div>
        <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
      </div>

      <div className="mt-3 flex flex-col gap-1.5 text-sm text-gray-600">
        <p className="flex items-center gap-2 truncate">
          <FiMail size={13} className="shrink-0 text-gray-400" />
          {contact.email}
        </p>
        <p className="flex items-center gap-2">
          <FiPhone size={13} className="shrink-0 text-gray-400" />
          {contact.phone}
        </p>
        <p className="flex items-center gap-2 truncate">
          <FiBriefcase size={13} className="shrink-0 text-gray-400" />
          {contact.company}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-end gap-1 border-t border-gray-100 pt-3">
        <Link
          to={detailsPath}
          aria-label={`View ${contact.fullName}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
        >
          <FiEye size={15} />
        </Link>
        <button
          type="button"
          onClick={() => onEdit(contact)}
          aria-label={`Edit ${contact.fullName}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
        >
          <FiEdit2 size={15} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(contact)}
          aria-label={`Delete ${contact.fullName}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-danger-500/10 hover:text-danger-600"
        >
          <FiTrash2 size={15} />
        </button>
      </div>
    </div>
  )
}
