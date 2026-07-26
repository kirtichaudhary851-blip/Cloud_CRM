import { Link } from 'react-router-dom'
import { FiChevronRight } from 'react-icons/fi'

// `items`: [{ label, path? }] — the last item (or any item without a
// `path`) renders as plain text since it's the current page, not a link.
// Generic enough for any future page (Deals, Tasks, ...), not Contacts-specific.
export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-gray-500">
      {items.map((item, index) => {
        const isLast = index === items.length - 1

        return (
          <span key={item.label} className="flex items-center gap-1.5">
            {index > 0 && <FiChevronRight size={13} className="text-gray-300" />}
            {item.path && !isLast ? (
              <Link to={item.path} className="hover:text-primary-600 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-gray-700' : ''}>{item.label}</span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
