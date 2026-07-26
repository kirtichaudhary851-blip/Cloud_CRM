import { Link } from 'react-router-dom'
import { FiEye, FiEdit2, FiTrash2, FiExternalLink } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { COMPANY_STATUS_DISPLAY } from '../../constants/companyStatus.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// One <tr> in CompanyTable.jsx — same "presentational row, page owns the
// data/callbacks" split as ContactRow.jsx. The Avatar here stands in for a
// real uploaded "Company Logo" (item 2's Logo column) — there's no file
// upload in this phase, so initials-on-a-colored-circle is the placeholder,
// same visual language Contacts already uses for people.
export function CompanyRow({ company, onEdit, onDelete }) {
  const detailsPath = `${ROUTE_PATHS.COMPANIES}/${company.id}`
  const statusDisplay = COMPANY_STATUS_DISPLAY[company.status]

  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
      <td className="py-3 pl-4 pr-2">
        <Avatar name={company.name} size="sm" />
      </td>
      <td className="py-3 pr-4">
        <Link to={detailsPath} className="font-medium text-gray-900 hover:text-primary-600 hover:underline">
          {company.name}
        </Link>
      </td>
      <td className="py-3 pr-4 text-gray-600">{company.industry}</td>
      <td className="py-3 pr-4">
        <a
          href={company.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-primary-600 hover:underline"
        >
          {company.website.replace(/^https?:\/\//, '')}
          <FiExternalLink size={12} />
        </a>
      </td>
      <td className="py-3 pr-4 text-gray-600">{company.email}</td>
      <td className="py-3 pr-4 text-gray-600">{company.phone}</td>
      <td className="py-3 pr-4 text-gray-600">{company.city}</td>
      <td className="py-3 pr-4 text-gray-600">{company.country}</td>
      <td className="py-3 pr-4 text-gray-600">{company.owner?.fullName}</td>
      <td className="py-3 pr-4 text-gray-600">{company.totalContacts}</td>
      <td className="py-3 pr-4 text-gray-600">{company.totalDeals}</td>
      <td className="py-3 pr-4">
        <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
      </td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-1">
          <Link
            to={detailsPath}
            aria-label={`View ${company.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
          >
            <FiEye size={15} />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(company)}
            aria-label={`Edit ${company.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600"
          >
            <FiEdit2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(company)}
            aria-label={`Delete ${company.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-danger-500/10 hover:text-danger-600"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      </td>
    </tr>
  )
}
