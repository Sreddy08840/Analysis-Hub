import { useState } from 'react'
import { Download, History, LayoutGrid } from 'lucide-react'
import { saveAs } from 'file-saver'
import { useAuth } from '../app/providers/AuthProvider'
import { Button } from '../shared/components/Button'
import { Card } from '../shared/components/Card'
import { Spinner } from '../shared/components/Spinner'
import { TextField } from '../shared/components/TextField'
import { SwotMatrix } from '../features/swot/SwotMatrix'
import { generateSwot, getSwotHistory, getSwotPdfUrl } from '../features/swot/swotApi'
import type { HttpError } from '../shared/api/http'
import type { SwotHistoryItem, SwotReport } from '../features/swot/swotApi'
import { AiReportPanel } from '../features/ai/AiReportPanel'
import { ExportPanel } from '../features/exports/ExportPanel'

export function SwotAnalysisPage() {
  const { token } = useAuth()
  const [businessName, setBusinessName] = useState('')
  const [industry, setIndustry] = useState('')
  const [goals, setGoals] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [report, setReport] = useState<SwotReport | null>(null)
  const [history, setHistory] = useState<SwotHistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  async function refreshHistory() {
    if (!token) return
    setLoadingHistory(true)
    try {
      const res = await getSwotHistory(token)
      setHistory(res.items)
    } finally {
      setLoadingHistory(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">SWOT Analysis</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enter business context and generate a structured SWOT report. Reports are saved to MongoDB.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void refreshHistory()}
            disabled={!token || loadingHistory}
          >
            <History className="h-4 w-4" />
            {loadingHistory ? 'Loading…' : 'Report history'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!token || !report?._id}
            onClick={async () => {
              if (!token || !report?._id) return
              const url = getSwotPdfUrl(report._id)
              const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
              const blob = await res.blob()
              saveAs(blob, `swot-${report._id}.pdf`)
            }}
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <LayoutGrid className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Inputs
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Business name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Acme Retail"
              />
              <TextField
                label="Industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. E-commerce"
              />
            </div>

            <label className="grid gap-1.5 text-sm">
              <span className="text-slate-700 dark:text-slate-200">Goals</span>
              <textarea
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                rows={5}
                placeholder="What are you trying to achieve in the next 3–12 months?"
                className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-950/40"
              />
            </label>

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
                    const res = await generateSwot(token, { businessName, industry, goals })
                    setReport(res.report)
                    await refreshHistory()
                  } catch (err) {
                    const e = err as HttpError
                    setError(e.message ?? 'Failed to generate SWOT')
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
                  'Generate SWOT'
                )}
              </Button>
            </div>
          </div>

          <Card className="p-4">
            <div className="text-sm font-semibold">Saved reports</div>
            <div className="mt-3 grid gap-2">
              {history.slice(0, 8).map((h) => (
                <div
                  key={h._id}
                  className="rounded-xl border border-white/30 bg-white/45 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                >
                  <div className="truncate font-medium">{h.businessName}</div>
                  <div className="mt-0.5 text-slate-500 dark:text-slate-400">{h.industry}</div>
                </div>
              ))}
              {!history.length ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">No SWOT reports yet.</div>
              ) : null}
            </div>
          </Card>
        </div>
      </Card>

      {report ? (
        <div className="grid gap-4">
          <SwotMatrix
            strengths={report.strengths}
            weaknesses={report.weaknesses}
            opportunities={report.opportunities}
            threats={report.threats}
          />
          <AiReportPanel
            module="swot"
            token={token}
            sourceId={report._id}
            title="AI Report for this SWOT"
          />
          <ExportPanel token={token} module="swot" sourceId={report._id} />
        </div>
      ) : null}
    </div>
  )
}

