import { useState } from 'react'
import { FormInput } from '../common/FormInput.jsx'
import { CONTACT_STATUS, CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'
import { LEAD_SOURCES } from '../../constants/leadSource.js'
import { ROLES } from '../../constants/roles.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { isRequired, isValidEmail, isValidPhone, hasMinLength } from '../../validations/validators.js'

const buildEmptyForm = (currentUser) => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  leadSource: LEAD_SOURCES[0],
  status: CONTACT_STATUS.LEAD,
  // Defaults to "assign to me" — the only value the backend will actually
  // accept for a Sales Executive anyway (see contact.service.js's
  // resolveOwner), and a sensible default for Admin/Sales Manager too.
  owner: currentUser?._id ?? '',
  notes: '',
})

// Same "validate on submit, show inline errors" pattern as RegisterPage.jsx.
// This is the FIRST line of defense only — contact.validation.js on the
// backend re-checks everything independently, because client-side
// validation can always be bypassed (disabled JS, a direct API call, etc).
function validate(form) {
  const errors = {}
  if (!isRequired(form.firstName) || !hasMinLength(form.firstName, 2)) {
    errors.firstName = 'First name must be at least 2 characters.'
  }
  if (!isRequired(form.lastName) || !hasMinLength(form.lastName, 2)) {
    errors.lastName = 'Last name must be at least 2 characters.'
  }
  if (!isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (form.phone && !isValidPhone(form.phone)) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (!isRequired(form.owner)) {
    errors.owner = 'Please assign a sales executive.'
  }
  return errors
}

// Shared by both Add and Edit (item 4: "same layout as Add Contact" means
// architecturally ONE form, not two near-duplicate ones). ContactFormModal.jsx
// decides the title/submit-label per mode and hands down `initialValues`;
// this component only knows about fields and validation, never about how a
// contact record is stored or where it goes after onSubmit.
export function ContactForm({ initialValues, assignableUsers, isSubmitting, onSubmit, onCancel, submitLabel }) {
  const { user } = useAuth()
  const [form, setForm] = useState(initialValues ?? buildEmptyForm(user))
  const [fieldErrors, setFieldErrors] = useState({})

  // A Sales Executive can never assign a contact to anyone but themselves —
  // contact.service.js's resolveOwner enforces this server-side regardless
  // of what this form sends, but disabling the field here means they see
  // the truth up front instead of submitting a choice the server will
  // silently override.
  const canReassignOwner = user?.role !== ROLES.SALES_EXECUTIVE

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const errors = validate(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput
          id="firstName"
          name="firstName"
          label="First name"
          value={form.firstName}
          onChange={handleChange}
          error={fieldErrors.firstName}
        />
        <FormInput
          id="lastName"
          name="lastName"
          label="Last name"
          value={form.lastName}
          onChange={handleChange}
          error={fieldErrors.lastName}
        />
      </div>

      <FormInput
        id="email"
        name="email"
        type="email"
        label="Email"
        value={form.email}
        onChange={handleChange}
        error={fieldErrors.email}
      />
      <FormInput
        id="phone"
        name="phone"
        type="tel"
        label="Phone"
        value={form.phone}
        onChange={handleChange}
        error={fieldErrors.phone}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput id="company" name="company" label="Company" value={form.company} onChange={handleChange} />
        <FormInput id="jobTitle" name="jobTitle" label="Job title" value={form.jobTitle} onChange={handleChange} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="leadSource"
          name="leadSource"
          label="Lead source"
          value={form.leadSource}
          onChange={handleChange}
          options={LEAD_SOURCES.map((source) => ({ value: source, label: source }))}
        />
        <SelectField
          id="status"
          name="status"
          label="Status"
          value={form.status}
          onChange={handleChange}
          options={Object.values(CONTACT_STATUS).map((status) => ({
            value: status,
            label: CONTACT_STATUS_DISPLAY[status].label,
          }))}
        />
      </div>

      <div className="flex flex-col gap-1">
        <SelectField
          id="owner"
          name="owner"
          label="Assigned sales executive"
          value={form.owner}
          onChange={handleChange}
          disabled={!canReassignOwner}
          options={assignableUsers.map((executive) => ({ value: executive._id, label: executive.fullName }))}
        />
        {fieldErrors.owner && (
          <p role="alert" className="text-xs text-danger-600">
            {fieldErrors.owner}
          </p>
        )}
        {!canReassignOwner && (
          <p className="text-xs text-gray-400">Contacts you create are automatically assigned to you.</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        {/* Labeled "Description" (not "Notes") since Phase 5C introduced a
            real, multi-entry Notes system (NotesSection.jsx on the Contact
            Details page) — this field is still the same single free-text
            contact.notes column from Phase 5B, just relabeled so the two
            concepts don't look like the same feature. */}
        <label htmlFor="notes" className="text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          value={form.notes}
          onChange={handleChange}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <div className="mt-2 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

// Small private select — FormInput only wraps <input> (a <select> needs an
// inner <option> list instead), so it's its own tiny component rather than
// forcing FormInput to handle two different HTML elements.
function SelectField({ id, name, label, value, onChange, options, disabled = false }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
