// Joins conditional Tailwind class names without pulling in a dependency.
// Usage: classNames('btn', isActive && 'btn-active', error && 'btn-error')
export const classNames = (...values) => values.filter(Boolean).join(' ')
