import { useMemo, useState } from 'react'
import { Download, History, ListChecks, Network, Target } from 'lucide-react'
import { saveAs } from 'file-saver'
import { useAuth } from '../app/providers/AuthProvider'
import { Button } from '../shared/components/Button'
import { Card } from '../shared/components/Card'
import { Spinner } from '../shared/components/Spinner'
import { FishboneDiagram } from '../features/rca/FishboneDiagram'
import {
  generateRca,
  getRcaHistory,
  getRcaPdfUrl,
  type Fishbone,
  type RcaHistoryItem,
  type RcaReport,
} from '../features/rca/rcaApi'
import type { HttpError } from '../shared/api/http'
import { AiReportPanel } from '../features/ai/AiReportPanel'
import { ExportPanel } from '../features/exports/ExportPanel'

const categories: (keyof Fishbone)[] = [
  'People',
  'Process',
  'Technology',
  'Environment',
  'Materials',
  'Measurement',
]

function emptyFishbone(): Fishbone {
  return { People: [], Process: [], Technology: [], Environment: [], Materials: [], Measurement: [] }
}

export function RootCauseAnalysisPage() {
  const { token } = useAuth()

  const [problemStatement, setProblemStatement] = useState('')
  const [whys, setWhys] = useState<string[]>([''])
  const [fishbone, setFishbone] = useState<Fishbone>(() => emptyFishbone())

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<RcaReport | null>(null)

  const [history, setHistory] = useState<RcaHistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const normalizedWhys = useMemo(() => whys.map((w) => w.trim()).filter(Boolean), [whys])

  async function refreshHistory() {
    if (!token) return
    setLoadingHistory(true)
    try {
      const res = await getRcaHistory(token)
      setHistory(res.items)
    } finally {
      setLoadingHistory(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Root Cause Analysis</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Write the problem statement, run Five Whys, generate a Fishbone diagram, and produce an action plan report.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => void refreshHistory()} disabled={!token || loadingHistory}>
            <History className="h-4 w-4" />
            {loadingHistory ? 'Loading…' : 'Report history'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!token || !report?._id}
            onClick={async () => {
              if (!token || !report?._id) return
              const url = getRcaPdfUrl(report._id)
              const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
              const blob = await res.blob()
              saveAs(blob, `rca-${report._id}.pdf`)
            }}
          >
            <Download className="h-4 w-4" />
            Download report
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setProblemStatement('')
              setWhys([''])
              setFishbone(emptyFishbone())
              setReport(null)
              setError(null)
            }}
          >
            New RCA
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6">
            <section className="grid gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Target className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Problem statement
              </div>
              <textarea
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                rows={4}
                placeholder="Describe the problem clearly (who/what/when/impact). Example: “Customer churn increased by 12% in the last 30 days.”"
                className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/40"
              />
            </section>

            <section className="grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ListChecks className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Five Whys
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setWhys((p) => (p.length >= 8 ? p : [...p, '']))}
                >
                  Add why
                </Button>
              </div>
              <div className="grid gap-2">
                {whys.map((w, idx) => (
                  <div key={idx} className="flex gap-2">
                    <div className="mt-2 w-16 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Why {idx + 1}
                    </div>
                    <input
                      value={w}
                      onChange={(e) =>
                        setWhys((p) => p.map((x, i) => (i === idx ? e.target.value : x)))
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white/70 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/40"
                      placeholder="Because…"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setWhys((p) => (p.length <= 1 ? [''] : p.filter((_, i) => i !== idx)))}
                      aria-label="Remove why"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Network className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Fishbone causes
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {categories.map((cat) => (
                  <Card key={cat} className="p-4">
                    <div className="text-sm font-semibold">{cat}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {fishbone[cat].map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/45 px-3 py-1 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                        >
                          {c}
                          <button
                            className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            onClick={() =>
                              setFishbone((p) => ({
                                ...p,
                                [cat]: p[cat].filter((_, i) => i !== idx),
                              }))
                            }
                            aria-label="Remove cause"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      {!fishbone[cat].length ? (
                        <span className="text-xs text-slate-500 dark:text-slate-400">Add causes below</span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white/70 px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/40"
                        placeholder={`Add a ${cat.toLowerCase()} cause`}
                        onKeyDown={(e) => {
                          if (e.key !== 'Enter') return
                          e.preventDefault()
                          const value = (e.currentTarget.value || '').trim()
                          if (!value) return
                          setFishbone((p) => ({ ...p, [cat]: [...p[cat], value].slice(0, 10) }))
                          e.currentTarget.value = ''
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          const input = e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement | null
                          const value = (input?.value || '').trim()
                          if (!value) return
                          setFishbone((p) => ({ ...p, [cat]: [...p[cat], value].slice(0, 10) }))
                          if (input) input.value = ''
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={!token || loading}
                onClick={async () => {
                  if (!token) return
                  setLoading(true)
                  setError(null)
                  try {
                    const res = await generateRca(token, {
                      problemStatement,
                      fiveWhys: normalizedWhys,
                      fishbone,
                    })
                    setReport(res.report)
                    await refreshHistory()
                  } catch (err) {
                    const e = err as HttpError
                    setError(e.message ?? 'Failed to generate RCA')
                  } finally {
                    setLoading(false)
                  }
                }}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" />
                    Generating…
                  </>
                ) : (
                  'Generate results'
                )}
              </Button>
            </div>
          </div>

          <Card className="p-4">
            <div className="text-sm font-semibold">Saved reports</div>
            <div className="mt-3 grid gap-2">
              {history.slice(0, 10).map((h) => (
                <div
                  key={h._id}
                  className="rounded-xl border border-white/30 bg-white/45 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                >
                  <div className="truncate font-medium">{h.problemStatement}</div>
                </div>
              ))}
              {!history.length ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">No RCA reports yet.</div>
              ) : null}
            </div>
          </Card>
        </div>
      </Card>

      {report ? (
        <div className="grid gap-4">
          <Card className="p-5">
            <div className="text-sm font-semibold">Fishbone diagram</div>
            <div className="mt-3">
              <FishboneDiagram fishbone={report.fishbone} />
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <div className="text-sm font-semibold">Root causes</div>
              <ul className="mt-3 grid gap-2 text-sm text-slate-700 dark:text-slate-200">
                {report.rootCauses.map((c, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-white/30 bg-white/40 px-3 py-2 shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 lg:col-span-2">
              <div className="text-sm font-semibold">Recommendations</div>
              <ul className="mt-3 grid gap-2 text-sm text-slate-700 dark:text-slate-200">
                {report.recommendations.map((c, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-white/30 bg-white/40 px-3 py-2 shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card className="p-5">
            <div className="text-sm font-semibold">Action plan</div>
            <div className="mt-3 overflow-auto">
              <table className="min-w-[760px] w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    {['Action', 'Owner', 'Due', 'Priority'].map((h) => (
                      <th
                        key={h}
                        className="border-b border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {report.actionPlan.map((a, idx) => (
                    <tr
                      key={idx}
                      className="odd:bg-white/35 even:bg-white/20 dark:odd:bg-slate-950/20 dark:even:bg-slate-950/10"
                    >
                      <td className="border-b border-slate-100 px-3 py-2 font-medium dark:border-slate-900">
                        {a.title}
                      </td>
                      <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{a.owner || '—'}</td>
                      <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{a.dueDate || '—'}</td>
                      <td className="border-b border-slate-100 px-3 py-2 dark:border-slate-900">{a.priority || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <AiReportPanel module="rca" token={token} sourceId={report._id} title="AI Report for this RCA" />
          <ExportPanel token={token} module="rca" sourceId={report._id} />
        </div>
      ) : null}
    </div>
  )
}

