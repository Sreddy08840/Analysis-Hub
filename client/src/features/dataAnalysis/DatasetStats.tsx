import { Card } from '../../shared/components/Card'
import type { NumericStat } from './types'

function fmt(n: number | undefined) {
  if (n == null || Number.isNaN(n)) return '—'
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs >= 1000) return n.toFixed(0)
  if (abs >= 10) return n.toFixed(2)
  return n.toFixed(4)
}

export function DatasetStats({ stats }: { stats: NumericStat[] }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Dataset statistics</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Computed for numeric columns
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{stats.length} numeric columns</div>
      </div>

      <div className="mt-4 overflow-auto">
        <table className="min-w-[820px] w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              {['Column', 'Count', 'Mean', 'Median', 'Mode', 'Min', 'Max', 'Std Dev'].map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap border-b border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.map((s) => (
              <tr key={s.column} className="odd:bg-white/35 even:bg-white/20 dark:odd:bg-slate-950/20 dark:even:bg-slate-950/10">
                <td className="whitespace-nowrap border-b border-slate-100 px-3 py-2 font-medium dark:border-slate-900">
                  {s.column}
                </td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{s.count}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.mean)}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.median)}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.mode)}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.min)}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.max)}</td>
                <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{fmt(s.stdDev)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

