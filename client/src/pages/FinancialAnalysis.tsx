import { useMemo, useState } from 'react'
import { Download, History, Wallet } from 'lucide-react'
import { saveAs } from 'file-saver'
import { useAuth } from '../app/providers/AuthProvider'
import { Button } from '../shared/components/Button'
import { Card } from '../shared/components/Card'
import { Spinner } from '../shared/components/Spinner'
import { TextField } from '../shared/components/TextField'
import { UploadDropzone } from '../features/dataAnalysis/UploadDropzone'
import type { HttpError } from '../shared/api/http'
import {
  generateFinancialReport,
  getFinancialHistory,
  getFinancialJsonUrl,
  type FinancialHistoryItem,
  type FinancialReport,
} from '../features/financial/financialApi'
import { FinancialCharts } from '../features/financial/FinancialCharts'
import { AiReportPanel } from '../features/ai/AiReportPanel'
import { ExportPanel } from '../features/exports/ExportPanel'

function fmtMoney(n: number | null) {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 })
}

function fmtPct(n: number | null) {
  if (n == null || !Number.isFinite(n)) return '—'
  return `${(n * 100).toFixed(2)}%`
}

function fmtRatio(n: number | null) {
  if (n == null || !Number.isFinite(n)) return '—'
  return n.toFixed(2)
}

export function FinancialAnalysisPage() {
  const { token } = useAuth()

  const [reportName, setReportName] = useState('')
  const [incomeFile, setIncomeFile] = useState<File | null>(null)
  const [balanceFile, setBalanceFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<FinancialReport | null>(null)

  const [history, setHistory] = useState<FinancialHistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const canRun = Boolean(token && incomeFile && balanceFile && !loading)

  const keyMetrics = useMemo(() => {
    const m = report?.metrics
    if (!m) return null
    return [
      { label: 'Revenue', value: fmtMoney(m.revenue) },
      { label: 'Net income', value: fmtMoney(m.netIncome) },
      { label: 'Profit margin', value: fmtPct(m.profitMargin) },
      { label: 'Current ratio', value: fmtRatio(m.currentRatio) },
      { label: 'Debt ratio', value: fmtRatio(m.debtRatio) },
    ]
  }, [report])

  async function refreshHistory() {
    if (!token) return
    setLoadingHistory(true)
    try {
      const res = await getFinancialHistory(token)
      setHistory(res.items)
    } finally {
      setLoadingHistory(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Financial Analysis</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload Income Statement and Balance Sheet to generate ratios, trends, and a health score. Reports are stored in MongoDB.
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
              const url = getFinancialJsonUrl(report._id)
              const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
              const blob = await res.blob()
              saveAs(blob, `financial-${report._id}.json`)
            }}
          >
            <Download className="h-4 w-4" />
            Download report
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setIncomeFile(null)
              setBalanceFile(null)
              setReport(null)
              setError(null)
            }}
          >
            New report
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Wallet className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Upload statements
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="grid gap-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Income Statement</div>
                <UploadDropzone
                  disabled={!token || loading}
                  onFile={(f) => {
                    setIncomeFile(f)
                    setError(null)
                  }}
                />
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {incomeFile ? `Selected: ${incomeFile.name}` : 'Upload CSV/XLSX'}
                </div>
              </div>

              <div className="grid gap-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Balance Sheet</div>
                <UploadDropzone
                  disabled={!token || loading}
                  onFile={(f) => {
                    setBalanceFile(f)
                    setError(null)
                  }}
                />
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {balanceFile ? `Selected: ${balanceFile.name}` : 'Upload CSV/XLSX'}
                </div>
              </div>
            </div>

            <div className="max-w-md">
              <TextField
                label="Report name (optional)"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="e.g. FY2025 Review"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={!canRun}
                onClick={async () => {
                  if (!token || !incomeFile || !balanceFile) return
                  setLoading(true)
                  setError(null)
                  try {
                    const res = await generateFinancialReport(token, incomeFile, balanceFile, reportName || undefined)
                    setReport(res.report)
                    await refreshHistory()
                  } catch (err) {
                    const e = err as HttpError
                    setError(e.message ?? 'Failed to generate report')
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
                  'Generate analysis'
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
                  <div className="truncate font-medium">{h.reportName || 'Financial report'}</div>
                  <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Health: {h.metrics?.healthScore ?? '—'} • {h.incomeOriginalName}
                  </div>
                </div>
              ))}
              {!history.length ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">No financial reports yet.</div>
              ) : null}
            </div>
          </Card>
        </div>
      </Card>

      {report ? (
        <>
          {keyMetrics ? (
            <div className="grid gap-4 md:grid-cols-5">
              {keyMetrics.map((m) => (
                <Card key={m.label} className="p-4">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="mt-1 text-lg font-semibold">{m.value}</div>
                </Card>
              ))}
            </div>
          ) : null}

          <div id="financial-charts">
            <FinancialCharts charts={report.charts} />
          </div>
          <AiReportPanel
            module="financial"
            token={token}
            sourceId={report._id}
            title="AI Report for this financial analysis"
          />
          <ExportPanel
            token={token}
            module="financial"
            sourceId={report._id}
            captureElementIds={['financial-charts']}
          />
        </>
      ) : null}
    </div>
  )
}

