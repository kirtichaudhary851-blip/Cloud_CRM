import { FiPlus, FiDownload } from 'react-icons/fi'
import { SearchBar } from '../common/SearchBar.jsx'
import { FilterButton } from '../common/FilterButton.jsx'
import { CompanySortDropdown } from './CompanySortDropdown.jsx'
import { COMPANY_STATUS, COMPANY_STATUS_DISPLAY } from '../../constants/companyStatus.js'
import { showInfo } from '../../utils/toast.js'

const STATUS_OPTIONS = Object.values(COMPANY_STATUS).map((status) => ({
  value: status,
  label: COMPANY_STATUS_DISPLAY[status].label,
}))

// The Companies list page's whole control row (item 1): search, status
// filter, sort, Add Company, Export. Search/Filter/Sort actually narrow the
// dummy dataset client-side (see CompaniesListPage.jsx) — Export stays a
// pure UI stub per the spec, since a real CSV/Excel export is a Phase 6B
// concern once there's real data behind it worth exporting.
export function CompaniesToolbar({ search, onSearchChange, statusFilter, onStatusFilterChange, sort, onSortChange, onAddCompany }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchBar value={search} onChange={onSearchChange} placeholder="Search companies by name, email, or city..." />

      <div className="flex flex-wrap items-center gap-2">
        <FilterButton label="Status" options={STATUS_OPTIONS} selected={statusFilter} onChange={onStatusFilterChange} />
        <CompanySortDropdown value={sort} onChange={onSortChange} />

        <button
          type="button"
          onClick={() => showInfo('Export will be available once Companies connects to the backend (Phase 6B).')}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          <FiDownload size={14} />
          Export
        </button>

        <button
          type="button"
          onClick={onAddCompany}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          <FiPlus size={15} />
          Add Company
        </button>
      </div>
    </div>
  )
}
