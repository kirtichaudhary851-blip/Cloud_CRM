import { SectionTitle } from '../dashboard/SectionTitle.jsx'
import { Skeleton } from '../common/Skeleton.jsx'

// The shell every chart renders inside — same card convention as every
// other dashboard section (rounded-2xl border, white surface, SectionTitle
// header). Owns all three states a chart can be in (items 13/14/15):
//   - isLoading  -> skeleton pulse block
//   - isEmpty    -> a plain "no data" message instead of a broken/blank chart
//   - otherwise  -> renders `children` (the actual Recharts markup)
// so individual chart components never have to think about loading/empty
// handling themselves — they just receive real data and draw it.
export function ChartCard({ title, subtitle, isLoading, isEmpty, emptyMessage = 'No data for this period yet.', action, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <SectionTitle title={title} subtitle={subtitle} action={action} />

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : isEmpty ? (
        <div className="flex h-72 items-center justify-center text-sm text-gray-400">{emptyMessage}</div>
      ) : (
        <div className="h-72">{children}</div>
      )}
    </section>
  )
}
