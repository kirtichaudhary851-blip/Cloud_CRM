import { Skeleton } from '../common/Skeleton.jsx'

const SKELETON_ROWS = 6
const COLUMN_WIDTHS = ['w-32', 'w-24', 'w-28', 'w-32', 'w-20', 'w-16', 'w-16', 'w-24', 'w-10', 'w-10', 'w-16']

// Loading placeholder shaped like CompanyTable.jsx's real rows (item 7).
// Shown while CompaniesListPage.jsx's isLoading flag is true — today that's
// just the dummy data's simulated brief load; Phase 6B's real fetch is a
// drop-in replacement for the same flag (mirrors ContactTableSkeleton.jsx).
export function CompanyTableSkeleton() {
  return (
    <div className="hidden sm:block">
      <table className="w-full text-left text-sm">
        <tbody>
          {Array.from({ length: SKELETON_ROWS }).map((_, rowIndex) => (
            <tr key={rowIndex} className="border-b border-gray-100 last:border-0">
              <td className="py-3 pl-4 pr-2">
                <Skeleton className="h-8 w-8 rounded-full" />
              </td>
              {COLUMN_WIDTHS.map((width, colIndex) => (
                <td key={colIndex} className="py-3 pr-4">
                  <Skeleton className={`h-3.5 ${width}`} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
