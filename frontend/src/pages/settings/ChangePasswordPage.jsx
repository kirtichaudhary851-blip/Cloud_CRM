import { useState } from 'react'
import { FormInput } from '../../components/common/FormInput.jsx'
import { Button } from '../../components/common/Button.jsx'
import { SectionTitle } from '../../components/dashboard/SectionTitle.jsx'
import { changePassword } from '../../services/authService.js'
import { hasMinLength, isRequired } from '../../validations/validators.js'
import { showSuccess } from '../../utils/toast.js'

const INITIAL_FORM = { currentPassword: '', newPassword: '', confirmNewPassword: '' }

function validate(form) {
  const errors = {}

  if (!isRequired(form.currentPassword)) {
    errors.currentPassword = 'Current password is required.'
  }
  if (!hasMinLength(form.newPassword, 8)) {
    errors.newPassword = 'New password must be at least 8 characters.'
  } else if (form.newPassword === form.currentPassword) {
    errors.newPassword = 'New password must be different from your current password.'
  }
  if (form.confirmNewPassword !== form.newPassword) {
    errors.confirmNewPassword = 'Passwords do not match.'
  }

  return errors
}

export function ChangePasswordPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const errors = validate(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await changePassword(form)
      showSuccess('Password changed successfully.')
      setForm(INITIAL_FORM)
    } catch (error) {
      if (error.details?.length) {
        setFieldErrors(Object.fromEntries(error.details.map((e) => [e.field, e.message])))
      } else if (error.statusCode === 401) {
        // "Current password is incorrect" from auth.service.js's
        // changePassword — tie it to that specific field, not a banner.
        setFieldErrors({ currentPassword: error.message })
      } else {
        setFieldErrors({})
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <SectionTitle title="Change Password" subtitle="Update the password you use to log in." />

        <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
          <FormInput
            id="currentPassword"
            name="currentPassword"
            type="password"
            label="Current password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={handleChange}
            error={fieldErrors.currentPassword}
          />
          <FormInput
            id="newPassword"
            name="newPassword"
            type="password"
            label="New password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={handleChange}
            error={fieldErrors.newPassword}
          />
          <FormInput
            id="confirmNewPassword"
            name="confirmNewPassword"
            type="password"
            label="Confirm new password"
            autoComplete="new-password"
            value={form.confirmNewPassword}
            onChange={handleChange}
            error={fieldErrors.confirmNewPassword}
          />

          <Button type="submit" isLoading={isSubmitting} className="mt-2 w-fit">
            Update password
          </Button>
        </form>
      </section>
    </div>
  )
}
