import { Scatter, Bar } from 'react-chartjs-2'
import { Card } from '../../shared/components/Card'
import type { StatResult } from './types'
import '../../features/dashboard/chartConfig'

function fmt(n: number) {
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs >= 1000) return n.toFixed(0)
  if (abs >= 10) return n.toFixed(2)
  return n.toFixed(4)
}

export function StatResults({ result }: { result: StatResult }) {
  const s: any = result.summary

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <div className="text-sm font-semibold">Statistical summary</div>
        <div className="mt-3 grid gap-2 text-sm text-slate-700 dark:text-slate-200">
          {'x' in s ? (
            <Row k="X column" v={s.x} />
          ) : null}
          {'y' in s ? (
            <Row k="Y column" v={s.y} />
          ) : null}
          {'value' in s ? (
            <Row k="Value column" v={s.value} />
          ) : null}
          {'group' in s ? (
            <Row k="Group column" v={s.group} />
          ) : null}
          {'n' in s ? <Row k="N" v={String(s.n)} /> : null}
          {'r' in s ? <Row k="Correlation (r)" v={fmt(s.r)} /> : null}
          {'r2' in s ? <Row k="R²" v={fmt(s.r2)} /> : null}
          {'slope' in s ? <Row k="Slope" v={fmt(s.slope)} /> : null}
          {'intercept' in s ? <Row k="Intercept" v={fmt(s.intercept)} /> : null}
          {'t' in s ? <Row k="t statistic" v={fmt(s.t)} /> : null}
          {'df' in s ? <Row k="Degrees of freedom" v={fmt(s.df)} /> : null}
          {'f' in s ? <Row k="F statistic" v={fmt(s.f)} /> : null}
          {'pValue' in s ? <Row k="p-value" v={fmt(s.pValue)} /> : null}
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-sm font-semibold">Visual chart</div>
        <div className="mt-4 h-[320px]">
          {result.chart?.kind === 'scatter' ? (
            <Scatter
              data={{
                datasets: [
                  {
                    label: 'Points',
                    data: result.chart.points,
                    backgroundColor: 'rgba(99,102,241,0.8)',
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: { title: { display: true, text: result.chart.xLabel }, grid: { display: false } },
                  y: { title: { display: true, text: result.chart.yLabel }, grid: { color: 'rgba(148,163,184,0.18)' } },
                },
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          ) : result.chart?.kind === 'scatter+line' ? (
            <Scatter
              data={{
                datasets: [
                  {
                    label: 'Points',
                    data: result.chart.points,
                    backgroundColor: 'rgba(99,102,241,0.75)',
                  },
                  {
                    label: 'Regression',
                    data: result.chart.line,
                    showLine: true,
                    borderColor: 'rgba(20,184,166,0.9)',
                    backgroundColor: 'rgba(20,184,166,0.1)',
                    pointRadius: 0,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  x: { title: { display: true, text: result.chart.xLabel }, grid: { display: false } },
                  y: { title: { display: true, text: result.chart.yLabel }, grid: { color: 'rgba(148,163,184,0.18)' } },
                },
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          ) : (
            <Bar
              data={{
                labels: result.chart?.labels ?? [],
                datasets: [
                  {
                    label: result.chart?.yLabel ?? 'Value',
                    data: result.chart?.values ?? [],
                    backgroundColor: 'rgba(99,102,241,0.65)',
                  },
                ],
              }}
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
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="text-slate-500 dark:text-slate-400">{k}</div>
      <div className="font-medium text-slate-900 dark:text-white">{v}</div>
    </div>
  )
}

