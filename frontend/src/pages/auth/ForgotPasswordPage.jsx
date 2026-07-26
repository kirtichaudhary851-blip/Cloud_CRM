import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthCard } from '../../components/auth/AuthCard.jsx'
import { FormInput } from '../../components/common/FormInput.jsx'
import { Button } from '../../components/common/Button.jsx'
import { forgotPassword } from '../../services/authService.js'
import { isValidEmail } from '../../validations/validators.js'
import { ROUTE_PATHS } from '../../constants/routePaths.js'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Set once the backend responds — the form is replaced with a
  // confirmation message either way, so a page refresh/back-button can't
  // resubmit the same request twice.
  const [isSubmitted, setIsSubmitted] = useState(false)
  // Dev-only: the backend echoes the reset link back in its response ONLY
  // when NODE_ENV=development (see auth.controller.js's forgotPassword) so
  // this can be tested without a real mailbox. It will be `null` in
  // production and this banner simply won't render.
  const [devResetUrl, setDevResetUrl] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isValidEmail(email)) {
      setFieldError('Enter a valid email address.')
      return
    }
    setFieldError('')

    setIsSubmitting(true)
    try {
      const response = await forgotPassword({ email })
      setDevResetUrl(response.data?.resetUrl ?? null)
      setIsSubmitted(true)
    } catch {
      // Deliberately generic — see auth.service.js's forgotPassword for why
      // this never reveals whether the email was found. Treat any failure
      // (network error, rate limit, etc.) the same as success from the
      // user's point of view.
      setIsSubmitted(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <Link to={ROUTE_PATHS.LOGIN} className="font-medium text-primary-600 hover:underline">
          Back to log in
        </Link>
      }
    >
      {isSubmitted ? (
        <div className="flex flex-col gap-3">
          <p className="rounded-lg bg-primary-50 px-3 py-2 text-sm text-primary-700">
            If an account with that email exists, a password reset link has been sent.
          </p>
          {devResetUrl && (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-xs text-gray-600">
              <p className="font-medium text-gray-700">Development only — no email service is set up yet:</p>
              <a href={devResetUrl} className="mt-1 block break-all text-primary-600 hover:underline">
                {devResetUrl}
              </a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormInput
            id="email"
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldError}
          />

          <Button type="submit" isLoading={isSubmitting} className="mt-2">
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
