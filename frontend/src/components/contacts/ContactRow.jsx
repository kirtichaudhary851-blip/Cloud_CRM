import { Link } from 'react-router-dom'
import { FiEye, FiEdit2, FiTrash2 } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'
import { formatDate } from '../../utils/formatDate.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// One <tr> in ContactTable.jsx. The avatar/name and the "View" icon both
// link to the same Contact Details route; Edit/Delete are callbacks handed
// down from ContactsListPage since they need to mutate its local state
// (a row has no state of its own — purely presentational, same as
// TaskCard/ActivityItem elsewhere in the app).
export function ContactRow({ contact, onEdit, onDelete, isSelected, onToggleSelect }) {
  const detailsPath = `${ROUTE_PATHS.CONTACTS}/${contact.id}`
  const statusDisplay = CONTACT_STATUS_DISPLAY[contact.status]

  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
      <td className="py-3 pr-2 pl-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${contact.fullName}`}
          className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
      </td>
      <td className="py-3 pl-2 pr-2">
        <Avatar name={contact.fullName} size="sm" />
      </td>
      <td className="py-3 pr-4">
        <Link to={detailsPath} className="font-medium text-gray-900 hover:text-primary-600 hover:underline">
          {contact.fullName}
        </Link>
      </td>
      <td className="py-3 pr-4 text-gray-600">{contact.email}</td>
      <td className="py-3 pr-4 text-gray-600">{contact.phone}</td>
      <td className="py-3 pr-4 text-gray-600">{contact.company}</td>
      <td className="py-3 pr-4 text-gray-600">{contact.jobTitle}</td>
      <td className="py-3 pr-4">
        <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
      </td>
      <td className="py-3 pr-4 text-gray-600">{contact.owner?.fullName}</td>
      <td className="py-3 pr-4 text-gray-500">{formatDate(contact.createdAt)}</td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-1">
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
      </td>
    </tr>
  )
}
