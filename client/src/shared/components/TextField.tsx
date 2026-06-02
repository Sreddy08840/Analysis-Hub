import clsx from 'clsx'
import type { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function TextField({ label, className, error, ...props }: Props) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="text-slate-700 dark:text-slate-200">{label}</span>
      <input
        className={clsx(
          'h-11 rounded-xl border px-3 outline-none transition',
          'border-slate-200 bg-white/70 text-slate-900 placeholder:text-slate-400',
          'focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20',
          'dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-50',
          error && 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/20',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-rose-500">{error}</span> : null}
    </label>
  )
}

