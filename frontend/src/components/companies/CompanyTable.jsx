import { FiBriefcase } from 'react-icons/fi'
import { CompanyRow } from './CompanyRow.jsx'
import { EmptyState } from '../common/EmptyState.jsx'

const COLUMNS = ['', 'Company Name', 'Industry', 'Website', 'Email', 'Phone', 'City', 'Country', 'Owner', 'Contacts', 'Deals', 'Status', 'Actions']

// Desktop/tablet table (item 2 — all 13 columns). Hidden below the `sm:`
// breakpoint in favor of CompanyCard.jsx's stacked layout (item 8,
// responsive design) — same split as ContactTable.jsx/ContactCard.jsx.
// `companies` is already the searched/filtered/sorted/paginated slice by
// the time it reaches here; this component only renders, it never decides
// which companies belong in the list.
export function CompanyTable({ companies, onEdit, onDelete, emptyMessage }) {
  if (companies.length === 0) {
    return (
      <div className="hidden sm:block">
        <EmptyState icon={FiBriefcase} title="No companies found" subtitle={emptyMessage} />
      </div>
    )
  }

  return (
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
            {COLUMNS.map((column, index) => (
              <th key={`${column}-${index}`} className="py-2 pr-4 pl-4 font-medium first:pl-4">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <CompanyRow key={company.id} company={company} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
