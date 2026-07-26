import { FiMail, FiPhone, FiGlobe, FiBriefcase, FiUser, FiMapPin, FiUsers, FiTrendingUp, FiFileText } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import { StatusBadge } from '../common/StatusBadge.jsx'
import { ActivityTimelineItem } from '../common/ActivityTimelineItem.jsx'
import { COMPANY_STATUS_DISPLAY } from '../../constants/companyStatus.js'
import { COMPANY_ACTIVITY_DISPLAY } from '../../constants/companyActivityDisplay.js'
import { formatDate } from '../../utils/formatDate.js'

// Deal-stage colors just for this read-only preview list — the real
// DEAL_STAGE enum + display map arrives with the Deals module; until then
// this is a small local lookup, not a shared constants file.
const DEAL_STAGE_TONE = {
  Qualification: 'primary',
  Proposal: 'warning',
  Negotiation: 'indigo',
  Won: 'success',
  Lost: 'danger',
}

// One labeled value in the info cards below — a tiny private layout helper,
// same idea as ContactDetails.jsx's InfoField.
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

// The full Company Details layout (item 5): profile header, Company
// Information, Address, Primary Contact, Associated Contacts, Associated
// Deals, Notes, and a dummy Activity Timeline. Everything here is read-only
// — every field comes straight from the dummy `company` object in
// dummyCompanies.js, there's no live data or mutation on this page in
// Phase 6A.
export function CompanyDetails({ company }) {
  const statusDisplay = COMPANY_STATUS_DISPLAY[company.status]

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={company.name} size="lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">{company.name}</h1>
              <StatusBadge label={statusDisplay.label} tone={statusDisplay.tone} />
            </div>
            <p className="mt-0.5 text-sm text-gray-500">{company.industry}</p>
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center gap-1.5 text-xs text-primary-600 hover:underline"
            >
              <FiGlobe size={12} />
              {company.website}
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Company Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoField icon={FiMail} label="Email" value={company.email} />
              <InfoField icon={FiPhone} label="Phone" value={company.phone} />
              <InfoField icon={FiBriefcase} label="Industry" value={company.industry} />
              <InfoField icon={FiUser} label="Owner" value={company.owner?.fullName} />
              <InfoField icon={FiUsers} label="Total Contacts" value={company.totalContacts} />
              <InfoField icon={FiTrendingUp} label="Total Deals" value={company.totalDeals} />
              <InfoField icon={FiUser} label="Created" value={formatDate(company.createdAt)} />
            </div>
            {company.description && (
              <div className="mt-4">
                <InfoField label="Description" value={company.description} />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Address</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoField icon={FiMapPin} label="Street Address" value={company.address} />
              <InfoField label="City" value={company.city} />
              <InfoField label="State" value={company.state} />
              <InfoField label="Country" value={company.country} />
              <InfoField label="ZIP Code" value={company.zip} />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Primary Contact</h2>
            <div className="mt-4 flex items-center gap-3">
              <Avatar name={company.primaryContact.fullName} size="sm" />
              <div>
                <p className="text-sm font-medium text-gray-900">{company.primaryContact.fullName}</p>
                <p className="text-xs text-gray-500">{company.primaryContact.jobTitle}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoField icon={FiMail} label="Email" value={company.primaryContact.email} />
              <InfoField icon={FiPhone} label="Phone" value={company.primaryContact.phone} />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Associated Contacts</h2>
            {company.associatedContacts.length === 0 ? (
              <p className="mt-3 text-sm text-gray-400">No contacts linked to this company yet.</p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {company.associatedContacts.map((contact) => (
                  <div key={contact.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                    <Avatar name={contact.fullName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{contact.fullName}</p>
                      <p className="truncate text-xs text-gray-500">{contact.jobTitle}</p>
                    </div>
                    <p className="hidden truncate text-xs text-gray-400 sm:block">{contact.email}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900">Associated Deals</h2>
            {company.associatedDeals.length === 0 ? (
              <p className="mt-3 text-sm text-gray-400">No deals linked to this company yet.</p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {company.associatedDeals.map((deal) => (
                  <div key={deal.id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{deal.title}</p>
                      <p className="text-xs text-gray-500">₹{deal.value.toLocaleString('en-IN')}</p>
                    </div>
                    <StatusBadge label={deal.stage} tone={DEAL_STAGE_TONE[deal.stage] ?? 'gray'} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <FiFileText size={14} />
              Notes
            </h2>
            <p className="mt-3 text-sm text-gray-600">{company.notes || 'No notes added yet.'}</p>
          </section>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-900">Activity Timeline</h2>
          {company.activityTimeline.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">No activity yet.</p>
          ) : (
            <div className="mt-4 flex flex-col">
              {company.activityTimeline.map((activity, index) => {
                const display = COMPANY_ACTIVITY_DISPLAY[activity.type]
                return (
                  <ActivityTimelineItem
                    key={`${activity.type}-${index}`}
                    isLast={index === company.activityTimeline.length - 1}
                    icon={display.icon}
                    tone={display.tone}
                    title={display.title}
                    description={activity.message}
                    timestamp={activity.timestamp}
                  />
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
