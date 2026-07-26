const CSV_COLUMNS = [
  { header: 'Full Name', value: (contact) => contact.fullName },
  { header: 'Email', value: (contact) => contact.email },
  { header: 'Phone', value: (contact) => contact.phone },
  { header: 'Company', value: (contact) => contact.company },
  { header: 'Job Title', value: (contact) => contact.jobTitle },
  { header: 'Status', value: (contact) => contact.status },
  { header: 'Lead Source', value: (contact) => contact.leadSource },
  { header: 'Assigned To', value: (contact) => contact.owner?.fullName ?? '' },
  { header: 'Tags', value: (contact) => (contact.tags ?? []).join('; ') },
  { header: 'Created At', value: (contact) => contact.createdAt },
]

// A cell containing a comma, quote, or newline would otherwise break the
// CSV's column structure — wrapping it in quotes (and doubling any quote
// characters already inside it) is the standard CSV escaping rule.
const escapeCsvCell = (value) => {
  const stringValue = String(value ?? '')
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

// Part 9's "Export Selected" — deliberately client-side only (see
// contact.service.js's header comment on why there's no backend export
// endpoint): this just re-serializes contacts the browser already has
// into a CSV file and triggers a download via a Blob URL.
export const exportContactsToCsv = (contacts, filename = 'contacts.csv') => {
  const headerRow = CSV_COLUMNS.map((column) => column.header).join(',')
  const dataRows = contacts.map((contact) => CSV_COLUMNS.map((column) => escapeCsvCell(column.value(contact))).join(','))
  const csvContent = [headerRow, ...dataRows].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
