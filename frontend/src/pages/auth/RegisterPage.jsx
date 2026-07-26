import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/auth/AuthCard.jsx'
import { FormInput } from '../../components/common/FormInput.jsx'
import { Button } from '../../components/common/Button.jsx'
import { register } from '../../services/authService.js'
import { isRequired, isValidEmail, isValidPhone, hasMinLength } from '../../validations/validators.js'
import { showSuccess, showError } from '../../utils/toast.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

const INITIAL_FORM = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' }

// Runs BEFORE the request is sent — catches obvious mistakes instantly
// without a network round trip. The backend re-validates everything
// regardless (see auth.validation.js) since client checks can be bypassed.
function validate(form) {
  const errors = {}

  if (!isRequired(form.fullName) || !hasMinLength(form.fullName, 2)) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }
  if (!isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (form.phone && !isValidPhone(form.phone)) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (!hasMinLength(form.password, 8)) {
    errors.password = 'Password must be at least 8 characters.'
  }
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function RegisterPage() {
  const navigate = useNavigate()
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
      // confirmPassword is a client-only UX check — the backend never
      // needs it, so it isn't sent.
      const { confirmPassword: _confirmPassword, ...payload } = form
      await register(payload)

      showSuccess('Account created! Please log in.')
      navigate(ROUTE_PATHS.LOGIN, { state: { email: form.email } })
    } catch (error) {
      // 409 = duplicate email → show it right under the email field.
      // 400 = validation → the backend's field errors, mapped the same way.
      if (error.statusCode === 409) {
        setFieldErrors({ email: error.message })
      } else if (error.details?.length) {
        setFieldErrors(Object.fromEntries(error.details.map((e) => [e.field, e.message])))
      } else {
        showError(error.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start managing your sales pipeline."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTE_PATHS.LOGIN} className="font-medium text-primary-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormInput
          id="fullName"
          name="fullName"
          label="Full name"
          autoComplete="name"
          value={form.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
        />
        <FormInput
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors.email}
        />
        <FormInput
          id="phone"
          name="phone"
          type="tel"
          label="Phone (optional)"
          autoComplete="tel"
          value={form.phone}
          onChange={handleChange}
          error={fieldErrors.phone}
        />
        <FormInput
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <FormInput
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
        />

        <Button type="submit" isLoading={isSubmitting} className="mt-2">
          Create account
        </Button>
      </form>
    </AuthCard>
  )
}
