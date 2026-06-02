import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../shared/components/Button'
import { Card } from '../shared/components/Card'
import { TextField } from '../shared/components/TextField'
import { Spinner } from '../shared/components/Spinner'
import { AuthLayout } from '../features/auth/AuthLayout'
import { validateLoginForm } from '../features/auth/validation'
import { useAuth } from '../app/providers/AuthProvider'
import type { HttpError } from '../shared/api/http'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your Analysis Hub dashboard"
      accent="indigo"
      footer={
        <>
          New here?{' '}
          <Link className="font-medium text-indigo-600 hover:underline dark:text-indigo-400" to="/register">
            Create an account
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
            const errors = validateLoginForm(email, password)
            setFieldErrors(errors)
            if (Object.keys(errors).length > 0) return

            setError(null)
            setLoading(true)
            try {
              await login(email, password)
              navigate(from, { replace: true })
            } catch (err) {
              const httpErr = err as HttpError
              setError(httpErr.message ?? 'Login failed')
            } finally {
              setLoading(false)
            }
          }}
        >
          <TextField
            label="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }))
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
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }))
            }}
            type="password"
            autoComplete="current-password"
            error={fieldErrors.password}
            placeholder="••••••••"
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
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </Button>
        </form>
      </Card>
    </AuthLayout>
  )
}
