// One button in the Quick Actions row — icon on top, label below. The page
// decides what clicking it actually does (real forms arrive in a later
// phase; for now it's wired to a "coming soon" toast).
export function QuickActionButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-1 flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-5 text-center transition hover:border-primary-200 hover:bg-primary-50/50 hover:shadow-sm"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        <Icon size={18} />
      </span>
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </button>
  )
}
