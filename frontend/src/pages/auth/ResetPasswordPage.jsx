import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthCard } from '../../components/auth/AuthCard.jsx'
import { FormInput } from '../../components/common/FormInput.jsx'
import { Button } from '../../components/common/Button.jsx'
import { resetPassword } from '../../services/authService.js'
import { hasMinLength } from '../../validations/validators.js'
import { showSuccess } from '../../utils/toast.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

function validate(form) {
  const errors = {}

  if (!hasMinLength(form.password, 8)) {
    errors.password = 'Password must be at least 8 characters.'
  }
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  // The token itself can be invalid/expired — that's not tied to a single
  // form field, so it gets its own banner (same pattern LoginPage uses for
  // "invalid email or password").
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const errors = validate(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    try {
      await resetPassword(token, form)
      showSuccess('Password reset successfully. Please log in.')
      navigate(ROUTE_PATHS.LOGIN)
    } catch (error) {
      if (error.details?.length) {
        setFieldErrors(Object.fromEntries(error.details.map((e) => [e.field, e.message])))
      } else {
        // Covers the 400 "invalid or expired token" case from
        // auth.service.js's resetPassword.
        setFormError(error.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a new password for your account."
      footer={
        <Link to={ROUTE_PATHS.FORGOT_PASSWORD} className="font-medium text-primary-600 hover:underline">
          Request a new link
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && (
          <p role="alert" className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-600">
            {formError}
          </p>
        )}

        <FormInput
          id="password"
          name="password"
          type="password"
          label="New password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <FormInput
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
        />

        <Button type="submit" isLoading={isSubmitting} className="mt-2">
          Reset password
        </Button>
      </form>
    </AuthCard>
  )
}
