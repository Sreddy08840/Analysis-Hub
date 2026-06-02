import clsx from 'clsx'
import { NavLink } from 'react-router-dom'
import type { ComponentType } from 'react'

export function SidebarNavLink({
  to,
  disabled,
  Icon,
  label,
}: {
  to: string
  disabled?: boolean
  Icon: ComponentType<{ className?: string }>
  label: string
}) {
  if (disabled) {
    return (
      <div
        className={clsx(
          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm',
          'text-slate-400 dark:text-slate-500',
        )}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
        <span className="ml-auto rounded-full border border-slate-200 px-2 py-0.5 text-[11px] dark:border-slate-800">
          Soon
        </span>
      </div>
    )
  }

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
          isActive
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-800/70',
        )
      }
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </NavLink>
  )
}

