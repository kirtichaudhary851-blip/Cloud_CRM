import { useState } from 'react'
import { FiMail, FiPhone, FiBriefcase, FiTag, FiUser } from 'react-icons/fi'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { ContactPhotoUpload } from './ContactPhotoUpload.jsx'
import { TagsEditor } from './TagsEditor.jsx'
import { NotesSection } from './NotesSection.jsx'
import { ContactFilesSection } from './ContactFilesSection.jsx'
import { ContactActivityTimeline } from './ContactActivityTimeline.jsx'
import { CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'
import { formatDate } from '../../utils/formatDate.js'

// One labeled value in the info cards below — a tiny private layout helper,
// not reused outside this file (same idea as TaskCard.jsx's private
// PriorityBadge).
function InfoField({ icon: Icon, label, value }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
        {Icon && <Icon size={12} />}
        {label}
      </p>
      <p className="mt-1 text-sm text-gray-900">{value || '—'}</p>
    </div>
  )
}

// Phase 5C: composes the full advanced Contact Details experience —
// profile header (now with an editable photo, Part 7), Contact/Company
// Information, Tags (Part 6), Notes (Part 5), Files (Part 7), and a REAL
// Activity Timeline (Part 8) fed by actual Activity documents instead of
// Phase 5B's derived stand-in. `onContactChange` lets the Tags/Photo
// editors — which mutate fields that live on the CONTACT itself, not a
// separate collection — tell ContactDetailsPage.jsx to refetch so this
// component always renders the current contact, not a stale copy.
export function ContactDetails({ contact, onContactChange }) {
  const statusDisplay = CONTACT_STATUS_DISPLAY[contact.status]

  // A single counter, bumped by every Notes/Tags/Files/Photo mutation —
  // ContactActivityTimeline watches this and refetches when it changes.
  // Simpler than each of the four editors needing to know about the
  // timeline directly; they just report "something happened" upward.
  const [activityRefreshKey, setActivityRefreshKey] = useState(0)
  const bumpActivity = () => setActivityRefreshKey((key) => key + 1)

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <ContactPhotoUpload
            contact={contact}
            onUploaded={() => {
              onContactChange?.()
              bumpActivity()
            }}
          />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">{contact.fullName}</h1>
              <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
            </div>
            <p className="mt-0.5 text-sm text-gray-500">
              {contact.jobTitle} at {contact.company}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
              <FiUser size={12} />
              Assigned to {contact.owner?.fullName}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Contact Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoField icon={FiMail} label="Email" value={contact.email} />
              <InfoField icon={FiPhone} label="Phone" value={contact.phone} />
              <InfoField icon={FiTag} label="Lead Source" value={contact.leadSource} />
              <InfoField icon={FiUser} label="Created" value={formatDate(contact.createdAt)} />
            </div>
            {/* Contact.notes: the single free-text field from Phase 5B's
                Contact Form — kept and relabeled "Description" now that
                "Notes" (below) means something more specific: the real,
                multi-entry, author-tracked Note collection from Part 5. */}
            {contact.notes && (
              <div className="mt-4">
                <InfoField label="Description" value={contact.notes} />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Company Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoField icon={FiBriefcase} label="Company" value={contact.company} />
              <InfoField icon={FiBriefcase} label="Job Title" value={contact.jobTitle} />
            </div>
          </section>

          <TagsEditor
            contact={contact}
            onChanged={() => {
              onContactChange?.()
              bumpActivity()
            }}
          />

          <NotesSection contactId={contact._id} onChanged={bumpActivity} />

          <ContactFilesSection contactId={contact._id} onChanged={bumpActivity} />
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">Activity Timeline</h2>
          <ContactActivityTimeline contactId={contact._id} refreshKey={activityRefreshKey} />
        </section>
      </div>
    </div>
  )
}
