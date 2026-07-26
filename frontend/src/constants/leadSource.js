// Plain display strings for the Contact Form's "Lead Source" select — unlike
// CONTACT_STATUS, nothing else in the UI needs to branch on this value (no
// badge, no filter), so a flat array is enough; it doesn't need the
// enum + display-map split.
export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Cold Call',
  'Social Media',
  'Advertisement',
  'Trade Show',
  'Other',
]
