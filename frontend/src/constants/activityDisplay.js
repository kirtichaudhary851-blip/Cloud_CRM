import { FiUserPlus, FiEdit3, FiTrendingUp, FiCheckSquare, FiCalendar, FiFileText, FiPaperclip, FiTag, FiX } from 'react-icons/fi'
import { ACTIVITY_TYPES } from './activityTypes.js'

// The backend only sends `{ type, message, createdAt }` per activity (see
// dashboard.service.js's getRecentActivities) — it doesn't know or care
// about icons/colors, that's a presentation concern. This maps each raw
// `type` to how ActivityTimelineItem.jsx should render it. Add a case here
// whenever a future module introduces a new activity type.
//
// Phase 5C: also powers the per-contact Activity Timeline (Part 8) — one
// shared map for both the dashboard's global feed and a single contact's
// history, since they're the same underlying Activity documents viewed
// two different ways. Retires the Phase 5A/5B-only
// constants/contactActivityDisplay.js, which duplicated this.
export const ACTIVITY_DISPLAY = {
  [ACTIVITY_TYPES.CONTACT_CREATED]: { icon: FiUserPlus, tone: 'success', title: 'Contact created' },
  [ACTIVITY_TYPES.CONTACT_UPDATED]: { icon: FiEdit3, tone: 'primary', title: 'Contact updated' },
  [ACTIVITY_TYPES.NOTE_ADDED]: { icon: FiFileText, tone: 'primary', title: 'Note added' },
  [ACTIVITY_TYPES.FILE_UPLOADED]: { icon: FiPaperclip, tone: 'indigo', title: 'File uploaded' },
  [ACTIVITY_TYPES.TAG_ADDED]: { icon: FiTag, tone: 'violet', title: 'Tag added' },
  [ACTIVITY_TYPES.TAG_REMOVED]: { icon: FiX, tone: 'gray', title: 'Tag removed' },
  [ACTIVITY_TYPES.DEAL_UPDATED]: { icon: FiTrendingUp, tone: 'violet', title: 'Deal updated' },
  [ACTIVITY_TYPES.TASK_COMPLETED]: { icon: FiCheckSquare, tone: 'success', title: 'Task completed' },
  [ACTIVITY_TYPES.MEETING_SCHEDULED]: { icon: FiCalendar, tone: 'warning', title: 'Meeting scheduled' },
}

// Fallback for a type this frontend doesn't recognize yet — keeps the UI
// from crashing if the backend ever adds a type before the frontend does.
export const DEFAULT_ACTIVITY_DISPLAY = { icon: FiCheckSquare, tone: 'primary', title: 'Activity' }
