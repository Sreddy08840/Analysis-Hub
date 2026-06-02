import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Crown, LogOut, Menu, Moon, Sun } from 'lucide-react'
import { navItems } from '../../shared/navigation/navItems'
import { SidebarNavLink } from './SidebarNavLink'
import { useTheme } from '../../app/providers/ThemeProvider'
import { useAuth } from '../../app/providers/AuthProvider'
import { Button } from '../../shared/components/Button'

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const year = useMemo(() => new Date().getFullYear(), [])

  return (
    <div className="min-h-dvh bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-950">
      <div className="mx-auto grid min-h-dvh max-w-7xl grid-cols-1 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="relative hidden border-r border-slate-200 bg-white/60 backdrop-blur lg:block dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex h-dvh flex-col p-4">
            <div className="flex items-center justify-between gap-3 px-2 py-2">
              <div className="grid">
                <div className="text-sm font-semibold tracking-tight">Analysis Hub</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Professional dashboard</div>
              </div>
            </div>

            <nav className="mt-3 grid gap-1">
              {navItems.map((it) => (
                <SidebarNavLink
                  key={it.key}
                  to={it.to}
                  disabled={it.disabled}
                  Icon={it.Icon}
                  label={it.label}
                />
              ))}
            </nav>

            <div className="mt-auto px-2 pt-4 text-xs text-slate-500 dark:text-slate-400">
              © {year} Analysis Hub
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-h-dvh flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/70 backdrop-blur dark:border-slate-800 dark:bg-slate-950/40">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800/70 lg:hidden"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open navigation"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="grid">
                  <div className="text-sm font-semibold tracking-tight">Dashboard</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Start an analysis (modules coming next)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {user ? (
                  <div className="hidden items-center gap-2 sm:flex">
                    {user.role === 'admin' ? (
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-300"
                      >
                        <Crown className="h-4 w-4" />
                        Admin
                      </Link>
                    ) : null}
                    <Link
                      to="/profile"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/60 px-3 py-1.5 text-sm transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800/70"
                    >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-semibold text-white">
                      {user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <span className="max-w-[120px] truncate font-medium text-slate-700 dark:text-slate-200">
                      {user.name}
                    </span>
                    </Link>
                  </div>
                ) : null}
                <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'} mode</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={loggingOut}
                  onClick={async () => {
                    setLoggingOut(true)
                    try {
                      await logout()
                      navigate('/login', { replace: true })
                    } finally {
                      setLoggingOut(false)
                    }
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">{loggingOut ? 'Signing out…' : 'Sign out'}</span>
                </Button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>

      {/* Mobile drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation overlay"
          />
          <motion.aside
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="absolute left-0 top-0 h-dvh w-[280px] border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between gap-3 px-1 py-2">
              <div className="text-sm font-semibold">Analysis Hub</div>
              <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
                Close
              </Button>
            </div>
            <nav className="mt-2 grid gap-1">
              {navItems.map((it) => (
                <div key={it.key} onClick={() => setSidebarOpen(false)}>
                  <SidebarNavLink
                    to={it.to}
                    disabled={it.disabled}
                    Icon={it.Icon}
                    label={it.label}
                  />
                </div>
              ))}
            </nav>
          </motion.aside>
        </div>
      ) : null}
    </div>
  )
}

