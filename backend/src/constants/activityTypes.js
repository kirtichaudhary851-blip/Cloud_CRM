// Started as the minimal 4-type set Phase 4B's dashboard feed needed.
// Phase 5C adds the five Contact-specific types its per-contact Activity
// Timeline (Part 8) requires — every one of them is written by
// contact.service.js / note.service.js / contactFile.service.js at the
// moment the corresponding action happens.
export const ACTIVITY_TYPES = {
  CONTACT_CREATED: 'contact_created',
  CONTACT_UPDATED: 'contact_updated',
  NOTE_ADDED: 'note_added',
  FILE_UPLOADED: 'file_uploaded',
  TAG_ADDED: 'tag_added',
  TAG_REMOVED: 'tag_removed',
  DEAL_UPDATED: 'deal_updated',
  TASK_COMPLETED: 'task_completed',
  MEETING_SCHEDULED: 'meeting_scheduled',
}
