// A contact's PHOTO is a single field on Contact.model.js itself (like
// User.profileImage) — it's never a list, so it doesn't belong here.
// These two types are the ones that legitimately accumulate over time.
export const CONTACT_FILE_TYPE = {
  DOCUMENT: 'document',
  BUSINESS_CARD: 'business_card',
}
