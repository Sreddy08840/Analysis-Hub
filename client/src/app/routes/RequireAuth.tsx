import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'
import type { ReactNode } from 'react'
import { Spinner } from '../../shared/components/Spinner'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { token, isLoading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (isLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-300">
          <Spinner className="text-indigo-600" />
          <span className="text-sm">Loading your session…</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
