import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Mail, User as UserIcon } from 'lucide-react'
import { useAuth } from '../app/providers/AuthProvider'
import { Card } from '../shared/components/Card'
import { TextField } from '../shared/components/TextField'
import { Button } from '../shared/components/Button'
import { Spinner } from '../shared/components/Spinner'
import { validateProfileForm } from '../features/auth/validation'
import { updateProfile } from '../shared/api/authApi'
import type { HttpError } from '../shared/api/http'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function ProfilePage() {
  const { user, token, updateUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')

  useEffect(() => {
    if (user?.name) setName(user.name)
  }, [user?.name])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (!user) return null

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account information
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-8 text-white">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-xl font-semibold backdrop-blur">
                {initials}
              </div>
              <div>
                <div className="text-lg font-semibold">{user.name}</div>
                <div className="text-sm text-indigo-100">{user.email}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40">
              <Mail className="h-4 w-4 text-slate-500" />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Email</div>
                <div className="text-sm font-medium">{user.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40">
              <Calendar className="h-4 w-4 text-slate-500" />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Member since</div>
                <div className="text-sm font-medium">{formatDate(user.createdAt)}</div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <UserIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold">Edit profile</h2>
        </div>

        <form
          className="grid max-w-md gap-4"
          noValidate
          onSubmit={async (e) => {
            e.preventDefault()
            const errors = validateProfileForm(name)
            setFieldErrors(errors)
            if (Object.keys(errors).length > 0) return

            if (!token) return
            setError(null)
            setMessage(null)
            setLoading(true)
            try {
              const { user: updated } = await updateProfile(token, name)
              updateUser(updated)
              setMessage('Profile updated successfully')
            } catch (err) {
              const httpErr = err as HttpError
              setError(httpErr.message ?? 'Failed to update profile')
            } finally {
              setLoading(false)
            }
          }}
        >
          <TextField
            label="Display name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (fieldErrors.name) setFieldErrors({})
            }}
            error={fieldErrors.name}
          />

          {message ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
              {message}
            </div>
          ) : null}
          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
              {error}
            </div>
          ) : null}

          <Button type="submit" disabled={loading} className="w-fit">
            {loading ? (
              <>
                <Spinner size="sm" />
                Saving…
              </>
            ) : (
              'Save changes'
            )}
          </Button>
        </form>
      </Card>
    </div>
  )
}
