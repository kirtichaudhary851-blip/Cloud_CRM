import { FiBriefcase } from 'react-icons/fi'
import { CompanyCard } from './CompanyCard.jsx'
import { EmptyState } from '../common/EmptyState.jsx'

// Mobile equivalent of CompanyTable.jsx — visible only below the `sm:`
// breakpoint, same empty-state handling, stacked CompanyCards instead of
// table rows. Kept as its own file so CompaniesListPage.jsx doesn't have to
// duplicate the breakpoint/empty-state logic once for the table and again
// for the cards (mirrors ContactCardList.jsx).
export function CompanyCardList({ companies, onEdit, onDelete, emptyMessage }) {
  if (companies.length === 0) {
    return (
      <div className="sm:hidden">
        <EmptyState icon={FiBriefcase} title="No companies found" subtitle={emptyMessage} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:hidden">
      {companies.map((company) => (
        <CompanyCard key={company.id} company={company} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  )
}
