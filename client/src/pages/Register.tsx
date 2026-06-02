import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../shared/components/Button'
import { Card } from '../shared/components/Card'
import { TextField } from '../shared/components/TextField'
import { Spinner } from '../shared/components/Spinner'
import { AuthLayout } from '../features/auth/AuthLayout'
import { validateRegisterForm } from '../features/auth/validation'
import { useAuth } from '../app/providers/AuthProvider'
import type { HttpError } from '../shared/api/http'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const clearField = (key: string) => {
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: '' }))
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Analysis Hub and start organizing your analyses"
      accent="teal"
      footer={
        <>
          Already have an account?{' '}
          <Link className="font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/login">
            Sign in
          </Link>
        </>
      }
    >
      <Card className="p-6 shadow-lg shadow-slate-200/50 dark:shadow-none">
        <form
          className="grid gap-4"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault()
            const errors = validateRegisterForm(name, email, password, confirmPassword)
            setFieldErrors(errors)
            if (Object.keys(errors).length > 0) return

            setError(null)
            setLoading(true)
            try {
              await register(name, email, password)
              navigate('/', { replace: true })
            } catch (err) {
              const httpErr = err as HttpError
              setError(httpErr.message ?? 'Registration failed')
            } finally {
              setLoading(false)
            }
          }}
        >
          <TextField
            label="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              clearField('name')
            }}
            autoComplete="name"
            error={fieldErrors.name}
            placeholder="Jane Doe"
          />
          <TextField
            label="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              clearField('email')
            }}
            type="email"
            autoComplete="email"
            error={fieldErrors.email}
            placeholder="you@company.com"
          />
          <TextField
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              clearField('password')
            }}
            type="password"
            autoComplete="new-password"
            error={fieldErrors.password}
            placeholder="At least 8 characters"
          />
          <TextField
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              clearField('confirmPassword')
            }}
            type="password"
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            placeholder="Repeat your password"
          />

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200"
            >
              {error}
            </div>
          ) : null}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Spinner size="sm" />
                Creating account…
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>
      </Card>
    </AuthLayout>
  )
}
