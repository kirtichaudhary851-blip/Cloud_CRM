import { FiBriefcase, FiEdit3, FiTrendingUp, FiUserPlus, FiFileText } from 'react-icons/fi'

// Phase 6A's Activity Timeline is 100% dummy data (item 5 / item 6B note) —
// there's no real Activity collection behind it yet, unlike
// activityDisplay.js which maps REAL backend activity types. This is its own
// small map so this phase never has to touch the real one; Phase 6B can
// delete this file once Companies gets genuine activity logging.
export const COMPANY_ACTIVITY_TYPES = {
  COMPANY_CREATED: 'company_created',
  DETAILS_UPDATED: 'details_updated',
  DEAL_ADDED: 'deal_added',
  CONTACT_LINKED: 'contact_linked',
  NOTE_ADDED: 'note_added',
}

export const COMPANY_ACTIVITY_DISPLAY = {
  [COMPANY_ACTIVITY_TYPES.COMPANY_CREATED]: { icon: FiBriefcase, tone: 'success', title: 'Company added' },
  [COMPANY_ACTIVITY_TYPES.DETAILS_UPDATED]: { icon: FiEdit3, tone: 'primary', title: 'Details updated' },
  [COMPANY_ACTIVITY_TYPES.DEAL_ADDED]: { icon: FiTrendingUp, tone: 'violet', title: 'Deal added' },
  [COMPANY_ACTIVITY_TYPES.CONTACT_LINKED]: { icon: FiUserPlus, tone: 'indigo', title: 'Contact linked' },
  [COMPANY_ACTIVITY_TYPES.NOTE_ADDED]: { icon: FiFileText, tone: 'primary', title: 'Note added' },
}
