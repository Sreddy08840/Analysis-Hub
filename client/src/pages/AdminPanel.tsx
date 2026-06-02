import { useEffect, useMemo, useState } from 'react'
import { Shield, Trash2, Users } from 'lucide-react'
import { useAuth } from '../app/providers/AuthProvider'
import { Card } from '../shared/components/Card'
import { Button } from '../shared/components/Button'
import { Spinner } from '../shared/components/Spinner'
import { getAnalytics, getReports, getUsers, updateUser, deleteReport } from '../features/admin/adminApi'

export function AdminPanelPage() {
  const { token, user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [reports, setReports] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    void refreshUser()
  }, [refreshUser])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!token || !isAdmin) return
      setLoading(true)
      setError(null)
      try {
        const [a, u, r] = await Promise.all([getAnalytics(token), getUsers(token), getReports(token)])
        if (cancelled) return
        setAnalytics(a)
        setUsers(u.users)
        setReports(r)
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Failed to load admin data')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [token, isAdmin])

  const statCards = useMemo(() => {
    if (!analytics) return []
    return [
      { label: 'Users', value: analytics.users.total },
      { label: 'Active users', value: analytics.users.active },
      { label: 'Uploads', value: analytics.reports.uploads },
      { label: 'SWOT', value: analytics.reports.swot },
      { label: 'RCA', value: analytics.reports.rca },
      { label: 'Financial', value: analytics.reports.financial },
      { label: 'AI reports', value: analytics.reports.ai },
    ]
  }, [analytics])

  if (!isAdmin) {
    return (
      <div className="mx-auto grid w-full max-w-3xl gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Shield className="h-4 w-4 text-rose-600" />
            Admin access required
          </div>
          <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Your account does not have the admin role.
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage users and reports with role-based access control.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Spinner className="text-indigo-600" /> Loading admin data…
        </div>
      ) : null}

      {analytics ? (
        <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
          {statCards.map((s) => (
            <Card key={s.label} className="p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</div>
              <div className="mt-1 text-lg font-semibold">{s.value}</div>
            </Card>
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Users
          </div>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-white/70 backdrop-blur dark:bg-slate-950/50">
                <tr>
                  {['Name', 'Email', 'Role', 'Active', ''].map((h) => (
                    <th key={h} className="border-b border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="odd:bg-white/35 even:bg-white/20 dark:odd:bg-slate-950/20 dark:even:bg-slate-950/10">
                    <td className="border-b border-slate-100 px-3 py-2 font-medium dark:border-slate-900">{u.name}</td>
                    <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{u.email}</td>
                    <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">
                      <select
                        value={u.role}
                        onChange={async (e) => {
                          if (!token) return
                          const role = e.target.value as 'user' | 'admin'
                          const res = await updateUser(token, u._id, { role })
                          setUsers((p) => p.map((x) => (x._id === u._id ? res.user : x)))
                        }}
                        className="h-9 rounded-xl border border-white/30 bg-white/55 px-2 text-sm shadow-sm backdrop-blur outline-none dark:border-slate-700/40 dark:bg-slate-950/20"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">
                      <input
                        type="checkbox"
                        checked={u.isActive}
                        onChange={async (e) => {
                          if (!token) return
                          const res = await updateUser(token, u._id, { isActive: e.target.checked })
                          setUsers((p) => p.map((x) => (x._id === u._id ? res.user : x)))
                        }}
                      />
                    </td>
                    <td className="border-b border-slate-100 px-3 py-2 text-right dark:border-slate-900"></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 text-sm font-semibold">Reports</div>
          <div className="max-h-[520px] overflow-auto space-y-3">
            {reports ? (
              <>
                <ReportList title="SWOT" items={reports.swot} module="swot" token={token!} onDelete={async () => {
                  const r = await getReports(token!)
                  setReports(r)
                }} />
                <ReportList title="Financial" items={reports.financial} module="financial" token={token!} onDelete={async () => {
                  const r = await getReports(token!)
                  setReports(r)
                }} />
                <ReportList title="Data uploads" items={reports.uploads} module="data" token={token!} onDelete={async () => {
                  const r = await getReports(token!)
                  setReports(r)
                }} />
                <ReportList title="RCA" items={reports.rca} module="rca" token={token!} onDelete={async () => {
                  const r = await getReports(token!)
                  setReports(r)
                }} />
              </>
            ) : (
              <div className="text-sm text-slate-500 dark:text-slate-400">No data</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function ReportList({
  title,
  items,
  module,
  token,
  onDelete,
}: {
  title: string
  items: any[]
  module: string
  token: string
  onDelete: () => Promise<void>
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </div>
      <div className="grid gap-2">
        {(items || []).slice(0, 10).map((it) => (
          <div
            key={it._id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/30 bg-white/45 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
          >
            <div className="min-w-0">
              <div className="truncate font-medium">{it.businessName || it.reportName || it.datasetName || it.originalName || it.problemStatement || it._id}</div>
              <div className="mt-0.5 text-slate-500 dark:text-slate-400">{new Date(it.createdAt).toLocaleString()}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await deleteReport(token, module, it._id)
                await onDelete()
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

