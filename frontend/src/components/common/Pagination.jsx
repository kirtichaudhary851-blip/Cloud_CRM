import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { classNames } from '../../utils/classNames.js'

// Generic page-number control — `page` is 1-indexed, `totalPages` is
// pre-computed by the caller (ContactsListPage.jsx does
// Math.ceil(filteredCount / pageSize)). Reusable by any future list page
// (Deals, Tasks, Companies), not Contacts-specific.
export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FiChevronLeft size={16} />
      </button>

      {pageNumbers.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onPageChange(number)}
          aria-current={number === page ? 'page' : undefined}
          className={classNames(
            'flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition',
            number === page ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100',
          )}
        >
          {number}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FiChevronRight size={16} />
      </button>
    </nav>
  )
}
