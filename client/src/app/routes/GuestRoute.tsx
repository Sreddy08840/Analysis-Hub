import { Navigate } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import type { ReactNode } from 'react'
import { Spinner } from '../../shared/components/Spinner'

export function GuestRoute({ children }: { children: ReactNode }) {
  const { token, isLoading, isAuthenticated } = useAuth()

  if (token && isLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-50 dark:bg-slate-950">
        <Spinner className="text-indigo-600" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
