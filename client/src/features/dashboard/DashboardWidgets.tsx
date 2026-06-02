import { motion } from 'framer-motion'
import { ArrowUpRight, Bookmark, Database, FileText, FolderClock, Sparkles } from 'lucide-react'
import { Doughnut, Line } from 'react-chartjs-2'
import { Card } from '../../shared/components/Card'
import { analysisDistribution, activityTimeline, monthlyUsage, recentAnalyses } from './mockData'
import { chartDefaults } from './chartConfig'
import clsx from 'clsx'
import type { ReactNode } from 'react'

function formatRelative(iso: string) {
  const d = new Date(iso).getTime()
  const diff = Math.max(0, Date.now() - d)
  const mins = Math.round(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function WelcomeCard({ name }: { name?: string }) {
  return (
    <Card className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_20%_0%,rgba(99,102,241,0.22),transparent_60%)]" />
      <div className="relative flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 dark:text-indigo-300">
          <Sparkles className="h-4 w-4" />
          Welcome back
        </div>
        <div className="text-2xl font-semibold tracking-tight">
          {name ? `Hi, ${name.split(' ')[0]}` : 'Hi there'} — ready to analyze?
        </div>
        <div className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Your workspace is set up with secure authentication, a professional dashboard, and analysis modules
          ready to be implemented next.
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Pill icon={<FolderClock className="h-4 w-4" />} label="Recent analyses" value={String(recentAnalyses.length)} />
          <Pill icon={<FileText className="h-4 w-4" />} label="Total reports" value="128" />
          <Pill icon={<Bookmark className="h-4 w-4" />} label="Saved" value="34" />
          <Pill icon={<Database className="h-4 w-4" />} label="Datasets" value="19" />
        </div>
      </div>
    </Card>
  )
}

function Pill({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/55 px-3 py-2 text-sm shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20">
      <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>
      <span className="text-slate-600 dark:text-slate-300">{label}</span>
      <span className="ml-1 font-semibold text-slate-900 dark:text-white">{value}</span>
    </div>
  )
}

export function StatCards() {
  const stats = [
    {
      label: 'Total Reports',
      value: '128',
      delta: '+12%',
      icon: FileText,
      tone: 'indigo',
    },
    {
      label: 'Saved Reports',
      value: '34',
      delta: '+4%',
      icon: Bookmark,
      tone: 'emerald',
    },
    {
      label: 'Uploaded Datasets',
      value: '19',
      delta: '+2',
      icon: Database,
      tone: 'amber',
    },
  ] as const

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((s, idx) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 * idx, ease: 'easeOut' }}
        >
          <Card className="p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="grid gap-1">
                <div className="text-sm text-slate-600 dark:text-slate-300">{s.label}</div>
                <div className="text-2xl font-semibold tracking-tight">{s.value}</div>
              </div>
              <div
                className={clsx(
                  'flex h-11 w-11 items-center justify-center rounded-2xl ring-1',
                  s.tone === 'indigo' && 'bg-indigo-600/10 text-indigo-700 ring-indigo-500/20 dark:text-indigo-300',
                  s.tone === 'emerald' && 'bg-emerald-600/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
                  s.tone === 'amber' && 'bg-amber-600/10 text-amber-700 ring-amber-500/20 dark:text-amber-300',
                )}
              >
                <s.icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-700 dark:text-emerald-300">
              <ArrowUpRight className="h-4 w-4" />
              <span className="font-medium">{s.delta}</span>
              <span className="text-slate-500 dark:text-slate-400">vs last month</span>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}

export function RecentAnalysesCard() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Recent analyses</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">Your latest work across modules</div>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        {recentAnalyses.map((a) => (
          <div
            key={a.id}
            className="flex flex-col gap-2 rounded-xl border border-white/40 bg-white/45 px-4 py-3 shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{a.title}</div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {a.type} • {formatRelative(a.createdAt)}
              </div>
            </div>
            <StatusBadge status={a.status} />
          </div>
        ))}
      </div>
    </Card>
  )
}

function StatusBadge({ status }: { status: 'Completed' | 'Draft' | 'Running' }) {
  const cls =
    status === 'Completed'
      ? 'bg-emerald-600/10 text-emerald-800 dark:text-emerald-200'
      : status === 'Running'
        ? 'bg-indigo-600/10 text-indigo-800 dark:text-indigo-200'
        : 'bg-amber-600/10 text-amber-900 dark:text-amber-200'
  return <span className={clsx('inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-medium', cls)}>{status}</span>
}

export function ActivityTimelineCard() {
  return (
    <Card className="p-5">
      <div>
        <div className="text-sm font-semibold">Activity</div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">Latest events in your workspace</div>
      </div>

      <div className="mt-4 grid gap-3">
        {activityTimeline.map((t, idx) => (
          <div key={t.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="mt-0.5 h-2.5 w-2.5 rounded-full bg-indigo-500" />
              {idx === activityTimeline.length - 1 ? null : (
                <span className="mt-2 h-full w-px bg-slate-200 dark:bg-slate-800" />
              )}
            </div>
            <div className="min-w-0 pb-2">
              <div className="text-sm font-medium">{t.label}</div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.meta}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatRelative(t.at)}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

export function AnalysisDistributionChartCard() {
  const data = {
    labels: analysisDistribution.labels,
    datasets: [
      {
        label: 'Analyses',
        data: analysisDistribution.values,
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
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Analysis distribution</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Share of analyses by type
          </div>
        </div>
      </div>

      <div className="mt-4 h-[260px]">
        <Doughnut
          data={data}
          options={{
            ...chartDefaults,
            cutout: '68%',
            plugins: {
              ...chartDefaults.plugins,
              legend: {
                position: 'bottom',
                labels: { ...chartDefaults.plugins.legend.labels, color: '#94a3b8' },
              },
              tooltip: { enabled: true },
            },
          }}
        />
      </div>
    </Card>
  )
}

export function MonthlyUsageChartCard() {
  const data = {
    labels: monthlyUsage.labels,
    datasets: [
      {
        label: 'Reports',
        data: monthlyUsage.reports,
        borderColor: 'rgba(99,102,241,0.9)',
        backgroundColor: 'rgba(99,102,241,0.18)',
        fill: true,
        tension: 0.35,
        pointRadius: 2,
      },
      {
        label: 'Datasets',
        data: monthlyUsage.datasets,
        borderColor: 'rgba(20,184,166,0.9)',
        backgroundColor: 'rgba(20,184,166,0.16)',
        fill: true,
        tension: 0.35,
        pointRadius: 2,
      },
    ],
  }

  return (
    <Card className="p-5">
      <div>
        <div className="text-sm font-semibold">Monthly usage</div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Reports and datasets over time
        </div>
      </div>
      <div className="mt-4 h-[260px]">
        <Line
          data={data}
          options={{
            ...chartDefaults,
            scales: {
              x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
              y: { grid: { color: 'rgba(148,163,184,0.18)' }, ticks: { color: '#94a3b8' } },
            },
            plugins: {
              ...chartDefaults.plugins,
              legend: {
                position: 'bottom',
                labels: { ...chartDefaults.plugins.legend.labels, color: '#94a3b8' },
              },
            },
          }}
        />
      </div>
    </Card>
  )
}

