import clsx from 'clsx'
import type { HTMLAttributes } from 'react'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        'rounded-2xl border border-white/30 bg-white/55 shadow-sm backdrop-blur-xl',
        'ring-1 ring-slate-900/5',
        'dark:border-slate-700/40 dark:bg-slate-900/45 dark:ring-white/10',
        className,
      )}
      {...props}
    />
  )
}

