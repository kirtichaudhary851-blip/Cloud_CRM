import { useState } from 'react'
import { FormInput } from '../common/FormInput.jsx'
import { COMPANY_STATUS, COMPANY_STATUS_DISPLAY } from '../../constants/companyStatus.js'
import { INDUSTRIES } from '../../constants/industry.js'
import { DUMMY_OWNERS } from '../../constants/dummyCompanies.js'
import { isRequired, isValidEmail, isValidPhone, hasMinLength } from '../../validations/validators.js'

const buildEmptyForm = () => ({
  name: '',
  industry: INDUSTRIES[0],
  website: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  country: '',
  zip: '',
  owner: DUMMY_OWNERS[0].id,
  description: '',
  status: COMPANY_STATUS.PROSPECT,
})

// Same "validate on submit, show inline errors" pattern as ContactForm.jsx.
// Phase 6A has no backend, so there's no second line of defense yet — Phase
// 6B's company.validation.js will re-check all of this server-side, exactly
// like contact.validation.js does for Contacts.
function validate(form) {
  const errors = {}
  if (!isRequired(form.name) || !hasMinLength(form.name, 2)) {
    errors.name = 'Company name must be at least 2 characters.'
  }
  if (!isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (form.phone && !isValidPhone(form.phone)) {
    errors.phone = 'Enter a valid phone number.'
  }
  return errors
}

// Shared by both Add and Edit (item 4: "same design as Add Company" means
// ONE form component, not two near-duplicate ones) — CompanyFormModal.jsx
// decides the title/submit-label per mode and hands down `initialValues`.
//
// Phase 6A note: `onSubmit` is called with the validated form values, but
// nothing upstream persists them anywhere (no dummy array mutation, no API
// call) — Save/Cancel are both UI-only here. See CompaniesListPage.jsx for
// why: Phase 6A explicitly excludes CRUD logic, only real GET/POST/PUT/
// DELETE calls in Phase 6B will make this data stick.
export function CompanyForm({ initialValues, isSubmitting, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(initialValues ?? buildEmptyForm())
  const [fieldErrors, setFieldErrors] = useState({})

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
      <FormInput id="name" name="name" label="Company Name" value={form.name} onChange={handleChange} error={fieldErrors.name} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="industry"
          name="industry"
          label="Industry"
          value={form.industry}
          onChange={handleChange}
          options={INDUSTRIES.map((industry) => ({ value: industry, label: industry }))}
        />
        <FormInput id="website" name="website" label="Website" placeholder="https://example.com" value={form.website} onChange={handleChange} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput id="email" name="email" type="email" label="Email" value={form.email} onChange={handleChange} error={fieldErrors.email} />
        <FormInput id="phone" name="phone" type="tel" label="Phone" value={form.phone} onChange={handleChange} error={fieldErrors.phone} />
      </div>

      <FormInput id="address" name="address" label="Address" value={form.address} onChange={handleChange} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput id="city" name="city" label="City" value={form.city} onChange={handleChange} />
        <FormInput id="state" name="state" label="State" value={form.state} onChange={handleChange} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormInput id="country" name="country" label="Country" value={form.country} onChange={handleChange} />
        <FormInput id="zip" name="zip" label="ZIP Code" value={form.zip} onChange={handleChange} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="owner"
          name="owner"
          label="Owner"
          value={form.owner}
          onChange={handleChange}
          options={DUMMY_OWNERS.map((owner) => ({ value: owner.id, label: owner.fullName }))}
        />
        <SelectField
          id="status"
          name="status"
          label="Status"
          value={form.status}
          onChange={handleChange}
          options={Object.values(COMPANY_STATUS).map((status) => ({ value: status, label: COMPANY_STATUS_DISPLAY[status].label }))}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={form.description}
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

// Small private select — mirrors ContactForm.jsx's SelectField exactly
// (FormInput only wraps <input>, a <select> needs its own <option> list).
function SelectField({ id, name, label, value, onChange, options }) {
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
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition focus:ring-2 focus:ring-primary-500"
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
