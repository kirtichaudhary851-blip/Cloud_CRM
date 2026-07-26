// Mirrors frontend/src/constants/contactStatus.js — kept in sync by hand
// (same reasoning as constants/roles.js on the frontend). A fixed set of
// values is what makes server-side validation and a colored status badge
// possible; a free-text status field could never be validated safely.
export const CONTACT_STATUS = {
  LEAD: 'lead',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  CUSTOMER: 'customer',
}

export const DEFAULT_CONTACT_STATUS = CONTACT_STATUS.LEAD
