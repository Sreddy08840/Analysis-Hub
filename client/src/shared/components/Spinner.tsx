import clsx from 'clsx'

export function Spinner({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
  return (
    <span
      className={clsx(
        'inline-block animate-spin rounded-full border-2 border-current border-r-transparent',
        dim,
        className,
      )}
      aria-hidden
    />
  )
}
