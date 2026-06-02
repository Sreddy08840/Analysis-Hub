import { Bar, Doughnut, Line } from 'react-chartjs-2'
import { Card } from '../../shared/components/Card'
import '../../features/dashboard/chartConfig'

export function FinancialCharts({ charts }: { charts: any }) {
  const trend = charts?.revenueTrend
  const expense = charts?.expenseBreakdown
  const score = charts?.healthScore?.score ?? 0

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2">
        <div className="text-sm font-semibold">Revenue trend</div>
        <div className="mt-4 h-[300px]">
          <Line
            data={{
              labels: trend?.labels ?? [],
              datasets: [
                {
                  label: 'Revenue',
                  data: trend?.revenue ?? [],
                  borderColor: 'rgba(99,102,241,0.9)',
                  backgroundColor: 'rgba(99,102,241,0.18)',
                  fill: true,
                  tension: 0.35,
                  pointRadius: 2,
                },
                {
                  label: 'Expenses',
                  data: trend?.expenses ?? [],
                  borderColor: 'rgba(244,63,94,0.85)',
                  backgroundColor: 'rgba(244,63,94,0.12)',
                  fill: true,
                  tension: 0.35,
                  pointRadius: 2,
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
        </div>
      </Card>

      <Card className="p-5">
        <div className="text-sm font-semibold">Expense breakdown</div>
        <div className="mt-4 h-[300px]">
          <Doughnut
            data={{
              labels: expense?.labels ?? [],
              datasets: [
                {
                  label: 'Expenses',
                  data: expense?.values ?? [],
                  backgroundColor: [
                    'rgba(99,102,241,0.75)',
                    'rgba(20,184,166,0.75)',
                    'rgba(245,158,11,0.75)',
                    'rgba(236,72,153,0.75)',
                    'rgba(14,165,233,0.75)',
                    'rgba(34,197,94,0.75)',
                  ],
                  borderWidth: 0,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: '65%',
              plugins: { legend: { position: 'bottom' } },
            }}
          />
        </div>
      </Card>

      <Card className="p-5 lg:col-span-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Financial health score</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Composite score from margins and ratios (0–100)
            </div>
          </div>
          <div className="text-2xl font-semibold">{score}</div>
        </div>
        <div className="mt-4 h-[120px]">
          <Bar
            data={{
              labels: ['Score'],
              datasets: [
                {
                  label: 'Health',
                  data: [score],
                  backgroundColor: score >= 70 ? 'rgba(34,197,94,0.65)' : score >= 40 ? 'rgba(245,158,11,0.65)' : 'rgba(244,63,94,0.65)',
                  borderWidth: 0,
                  borderRadius: 12,
                },
                {
                  label: 'Max',
                  data: [100],
                  backgroundColor: 'rgba(148,163,184,0.15)',
                  borderWidth: 0,
                  borderRadius: 12,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              indexAxis: 'y',
              scales: {
                x: { min: 0, max: 100, grid: { color: 'rgba(148,163,184,0.18)' } },
                y: { grid: { display: false } },
              },
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </Card>
    </div>
  )
}

