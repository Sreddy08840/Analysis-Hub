import { motion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  title: string
  subtitle: string
  children: ReactNode
  accent?: 'indigo' | 'teal'
  footer?: ReactNode
}

const accents = {
  indigo: 'bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.22),transparent_70%)]',
  teal: 'bg-[radial-gradient(60%_60%_at_50%_0%,rgba(20,184,166,0.22),transparent_70%)]',
}

export function AuthLayout({ title, subtitle, children, accent = 'indigo', footer }: Props) {
  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-2">
      <div className={['pointer-events-none absolute inset-0 lg:hidden', accents[accent]].join(' ')} />

      <div className="relative hidden flex-col justify-between border-r border-slate-200 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-10 text-white lg:flex dark:border-slate-800">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <BarChart3 className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">Analysis Hub</span>
          </Link>
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-indigo-100">
            Professional analysis workspace with secure authentication, dashboard insights, and
            modular analysis tools.
          </p>
        </div>
        <ul className="grid gap-3 text-sm text-indigo-100/90">
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            JWT-secured API
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            bcrypt password hashing
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Protected dashboard routes
          </li>
        </ul>
      </div>

      <div className="relative grid place-items-center px-4 py-12">
        <div className={['pointer-events-none absolute inset-0 hidden lg:block', accents[accent]].join(' ')} />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative w-full max-w-md"
        >
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-3 flex justify-center lg:hidden">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30">
                <BarChart3 className="h-5 w-5" />
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
          {footer ? <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</div> : null}
        </motion.div>
      </div>
    </div>
  )
}
