import { useMemo, useState } from 'react'
import { Bar, Line, Pie } from 'react-chartjs-2'
import { Card } from '../../shared/components/Card'
import type { DatasetPreview } from './types'
import clsx from 'clsx'
import '../../features/dashboard/chartConfig'

type ChartKind = 'bar' | 'pie' | 'line' | 'histogram'

function toNumber(v: unknown) {
  if (v == null) return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const s = String(v).trim()
  if (!s) return null
  const n = Number(s.replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function buildHistogram(values: number[], bins = 12) {
  if (values.length === 0) return { labels: [], counts: [] }
  const min = Math.min(...values)
  const max = Math.max(...values)
  if (min === max) return { labels: [`${min}`], counts: [values.length] }
  const step = (max - min) / bins
  const counts = new Array(bins).fill(0)
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - min) / step)))
    counts[idx] += 1
  }
  const labels = counts.map((_, i) => {
    const a = min + i * step
    const b = a + step
    return `${a.toFixed(2)}–${b.toFixed(2)}`
  })
  return { labels, counts }
}

export function ChartsPanel({ dataset }: { dataset: DatasetPreview }) {
  const [kind, setKind] = useState<ChartKind>('bar')
  const [column, setColumn] = useState(dataset.columns[0] ?? '')

  const { numericColumns, categoricalColumns } = useMemo(() => {
    const numeric: string[] = []
    const categorical: string[] = []
    for (const c of dataset.columns) {
      let numCount = 0
      let seen = 0
      for (const r of dataset.previewRows.slice(0, 80)) {
        const v = r[c]
        if (v == null || String(v).trim() === '') continue
        seen += 1
        if (toNumber(v) != null) numCount += 1
      }
      if (seen > 0 && numCount / seen > 0.7) numeric.push(c)
      else categorical.push(c)
    }
    return { numericColumns: numeric, categoricalColumns: categorical }
  }, [dataset.columns, dataset.previewRows])

  const effectiveColumns = kind === 'pie' ? categoricalColumns : numericColumns.length ? numericColumns : dataset.columns

  const chart = useMemo(() => {
    const rows = dataset.previewRows
    if (!column) return null

    if (kind === 'pie' || kind === 'bar') {
      const freq = new Map<string, number>()
      for (const r of rows) {
        const key = String(r[column] ?? '').trim() || '(empty)'
        freq.set(key, (freq.get(key) || 0) + 1)
      }
      const entries = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
      const labels = entries.map(([k]) => k)
      const values = entries.map(([, v]) => v)
      const data = {
        labels,
        datasets: [
          {
            label: 'Count',
            data: values,
            backgroundColor: [
              'rgba(99,102,241,0.75)',
              'rgba(20,184,166,0.75)',
              'rgba(245,158,11,0.75)',
              'rgba(236,72,153,0.75)',
              'rgba(14,165,233,0.75)',
              'rgba(34,197,94,0.75)',
              'rgba(148,163,184,0.75)',
              'rgba(244,63,94,0.75)',
            ],
            borderWidth: 0,
          },
        ],
      }
      return { type: kind, data }
    }

    if (kind === 'line') {
      const labels: string[] = []
      const values: number[] = []
      rows.forEach((r, i) => {
        const n = toNumber(r[column])
        if (n == null) return
        labels.push(String(i + 1))
        values.push(n)
      })
      return {
        type: kind,
        data: {
          labels,
          datasets: [
            {
              label: column,
              data: values,
              borderColor: 'rgba(99,102,241,0.9)',
              backgroundColor: 'rgba(99,102,241,0.18)',
              fill: true,
              tension: 0.35,
              pointRadius: 2,
            },
          ],
        },
      }
    }

    // histogram
    const values = rows.map((r) => toNumber(r[column])).filter((v): v is number => v != null)
    const { labels, counts } = buildHistogram(values, 12)
    return {
      type: kind,
      data: {
        labels,
        datasets: [
          {
            label: 'Frequency',
            data: counts,
            backgroundColor: 'rgba(99,102,241,0.55)',
            borderColor: 'rgba(99,102,241,0.9)',
            borderWidth: 1,
          },
        ],
      },
    }
  }, [dataset.previewRows, kind, column])

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-sm font-semibold">Charts</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Visualize your preview data (swap to real dataset later)
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={kind} onChange={(v) => setKind(v as ChartKind)}>
            <option value="bar">Bar</option>
            <option value="pie">Pie</option>
            <option value="line">Line</option>
            <option value="histogram">Histogram</option>
          </Select>
          <Select value={column} onChange={(v) => setColumn(v)}>
            {effectiveColumns.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-4 h-[320px]">
        {!chart ? null : chart.type === 'pie' ? (
          <Pie
            data={chart.data}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom' } },
            }}
          />
        ) : chart.type === 'line' ? (
          <Line
            data={chart.data}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { grid: { display: false } },
                y: { grid: { color: 'rgba(148,163,184,0.18)' } },
              },
              plugins: { legend: { position: 'bottom' } },
            }}
          />
        ) : (
          <Bar
            data={chart.data}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: { grid: { display: false } },
                y: { grid: { color: 'rgba(148,163,184,0.18)' } },
              },
              plugins: { legend: { position: 'bottom' } },
            }}
          />
        )}
      </div>
    </Card>
  )
}

function Select({
  value,
  onChange,
  children,
}: {
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={clsx(
        'h-10 rounded-xl border px-3 text-sm outline-none transition',
        'border-white/30 bg-white/55 text-slate-800 shadow-sm backdrop-blur',
        'focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20',
        'dark:border-slate-700/40 dark:bg-slate-950/20 dark:text-slate-100',
      )}
    >
      {children}
    </select>
  )
}

