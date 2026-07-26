import { Link } from 'react-router-dom'
import { FiEye, FiEdit2, FiTrash2, FiMail, FiPhone, FiMapPin, FiUsers, FiTrendingUp } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { COMPANY_STATUS_DISPLAY } from '../../constants/companyStatus.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

// Mobile equivalent of CompanyRow.jsx — same data, same actions, stacked
// card instead of a 13-column table row. Swapped in below the `sm:`
// breakpoint (see CompanyCardList.jsx / CompanyTable.jsx).
export function CompanyCard({ company, onEdit, onDelete }) {
  const detailsPath = `${ROUTE_PATHS.COMPANIES}/${company.id}`
  const statusDisplay = COMPANY_STATUS_DISPLAY[company.status]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Link to={detailsPath} className="flex min-w-0 items-center gap-3">
          <Avatar name={company.name} />
          <div className="min-w-0">
            <p className="truncate font-medium text-gray-900">{company.name}</p>
            <p className="truncate text-xs text-gray-500">{company.industry}</p>
          </div>
        </Link>
        <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
      </div>

      <div className="mt-3 flex flex-col gap-1.5 text-sm text-gray-600">
        <p className="flex items-center gap-2 truncate">
          <FiMail size={13} className="shrink-0 text-gray-400" />
          {company.email}
        </p>
        <p className="flex items-center gap-2">
          <FiPhone size={13} className="shrink-0 text-gray-400" />
          {company.phone}
        </p>
        <p className="flex items-center gap-2 truncate">
          <FiMapPin size={13} className="shrink-0 text-gray-400" />
          {company.city}, {company.country}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <FiUsers size={13} className="text-gray-400" />
          {company.totalContacts} contacts
        </span>
        <span className="flex items-center gap-1.5">
          <FiTrendingUp size={13} className="text-gray-400" />
          {company.totalDeals} deals
        </span>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1 border-t border-gray-100 pt-3">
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
    </div>
  )
}
