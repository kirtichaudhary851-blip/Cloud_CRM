import { Skeleton } from '../common/Skeleton.jsx'

const SKELETON_CARDS = 4

// Loading placeholder shaped like CompanyCard.jsx (item 7), shown below the
// `sm:` breakpoint while CompaniesListPage.jsx is loading (mirrors
// ContactCardSkeleton.jsx).
export function CompanyCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 sm:hidden">
      {Array.from({ length: SKELETON_CARDS }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="mt-2 h-3 w-20" />
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      ))}
    </div>
  )
}
