// The raw values a contact's `status` field can hold. Kept as an enum (not
// free text) for the same reason DEAL_STAGES/TASK_STATUS are enums on the
// backend — a fixed, known set of values is what makes a status filter and a
// colored badge possible in the first place.
export const CONTACT_STATUS = {
  LEAD: 'lead',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  CUSTOMER: 'customer',
}

// Same "raw value -> how to display it" split as activityDisplay.js: the
// data never carries a color or a human label, only a plain string — this
// map is the one place that decides what 'active' LOOKS like.
export const CONTACT_STATUS_DISPLAY = {
  [CONTACT_STATUS.LEAD]: { label: 'Lead', tone: 'primary' },
  [CONTACT_STATUS.ACTIVE]: { label: 'Active', tone: 'success' },
  [CONTACT_STATUS.INACTIVE]: { label: 'Inactive', tone: 'gray' },
  [CONTACT_STATUS.CUSTOMER]: { label: 'Customer', tone: 'violet' },
}
