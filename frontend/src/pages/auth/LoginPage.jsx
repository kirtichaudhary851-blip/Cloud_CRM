import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/auth/AuthCard.jsx'
import { FormInput } from '../../components/common/FormInput.jsx'
import { Button } from '../../components/common/Button.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { isValidEmail, isRequired } from '../../validations/validators.js'
import { showSuccess } from '../../utils/toast.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

function validate(form) {
  const errors = {}

  if (!isValidEmail(form.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!isRequired(form.password)) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  // Prefilled when arriving here right after a successful registration.
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  // Invalid-credentials errors are shown as one banner, not tied to a
  // specific field — see Phase 3A's security notes on not revealing
  // whether the email or the password was the wrong one.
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
      const user = await login(form)
      showSuccess(`Welcome back, ${user.fullName.split(' ')[0]}!`)
      navigate(ROUTE_PATHS.HOME)
    } catch (error) {
      if (error.details?.length) {
        setFieldErrors(Object.fromEntries(error.details.map((e) => [e.field, e.message])))
      } else {
        // Covers both 401 (invalid credentials) and unexpected errors —
        // same generic-banner treatment either way.
        setFormError(error.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your CRM account."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to={ROUTE_PATHS.REGISTER} className="font-medium text-primary-600 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && (
          <p role="alert" className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-600">
            {formError}
          </p>
        )}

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
          id="password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />

        <Link to={ROUTE_PATHS.FORGOT_PASSWORD} className="-mt-2 self-end text-xs font-medium text-primary-600 hover:underline">
          Forgot password?
        </Link>

        <Button type="submit" isLoading={isSubmitting} className="mt-2">
          Log in
        </Button>
      </form>
    </AuthCard>
  )
}
