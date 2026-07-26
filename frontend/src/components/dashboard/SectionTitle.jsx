// Consistent heading for every dashboard section. `action` is an optional
// element rendered on the right (e.g. a "View all" link once real list
// pages exist) — most sections won't pass one.
export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
