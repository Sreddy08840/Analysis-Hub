import { Card } from '../../shared/components/Card'

export function SwotMatrix({
  strengths,
  weaknesses,
  opportunities,
  threats,
}: {
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  threats: string[]
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MatrixCard title="Strengths" tone="indigo" items={strengths} />
      <MatrixCard title="Weaknesses" tone="amber" items={weaknesses} />
      <MatrixCard title="Opportunities" tone="emerald" items={opportunities} />
      <MatrixCard title="Threats" tone="rose" items={threats} />
    </div>
  )
}

function MatrixCard({
  title,
  items,
  tone,
}: {
  title: string
  items: string[]
  tone: 'indigo' | 'amber' | 'emerald' | 'rose'
}) {
  const toneCls =
    tone === 'indigo'
      ? 'from-indigo-600/12 to-transparent text-indigo-700 dark:text-indigo-300'
      : tone === 'amber'
        ? 'from-amber-600/12 to-transparent text-amber-800 dark:text-amber-200'
        : tone === 'emerald'
          ? 'from-emerald-600/12 to-transparent text-emerald-800 dark:text-emerald-200'
          : 'from-rose-600/12 to-transparent text-rose-800 dark:text-rose-200'

  return (
    <Card className="overflow-hidden">
      <div className={`border-b border-white/30 bg-gradient-to-r ${toneCls} px-5 py-4 text-sm font-semibold dark:border-slate-800`}>
        {title}
      </div>
      <div className="p-5">
        {items.length ? (
          <ul className="grid gap-2 text-sm text-slate-700 dark:text-slate-200">
            {items.map((it, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-white/30 bg-white/40 px-3 py-2 shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
              >
                {it}
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-slate-500 dark:text-slate-400">—</div>
        )}
      </div>
    </Card>
  )
}

