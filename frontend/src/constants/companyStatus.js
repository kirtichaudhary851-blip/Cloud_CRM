// The raw values a company's `status` field can hold. Same enum + display-map
// split as contactStatus.js — the data only ever carries a plain string, this
// map is the one place that decides what each value looks like as a badge.
export const COMPANY_STATUS = {
  ACTIVE: 'active',
  PROSPECT: 'prospect',
  INACTIVE: 'inactive',
}

export const COMPANY_STATUS_DISPLAY = {
  [COMPANY_STATUS.ACTIVE]: { label: 'Active', tone: 'success' },
  [COMPANY_STATUS.PROSPECT]: { label: 'Prospect', tone: 'warning' },
  [COMPANY_STATUS.INACTIVE]: { label: 'Inactive', tone: 'gray' },
}
