// Mirrors frontend/src/constants/leadSource.js. Nothing on the backend
// branches on a specific source (no badge/filter), but it's still an enum
// on the schema so a typo like "Webiste" can never be saved.
export const LEAD_SOURCES = ['Website', 'Referral', 'Cold Call', 'Social Media', 'Advertisement', 'Trade Show', 'Other']

export const DEFAULT_LEAD_SOURCE = LEAD_SOURCES[0]
