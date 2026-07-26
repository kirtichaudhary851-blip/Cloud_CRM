// "Shivam Chaudhary" -> "SC". Falls back to the first two letters of a
// single name, or "?" if no name is available yet (e.g. mid page-load).
export const getInitials = (fullName = '') => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
