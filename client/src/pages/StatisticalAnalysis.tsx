import { useMemo, useState } from 'react'
import { Download, FlaskConical, History } from 'lucide-react'
import { saveAs } from 'file-saver'
import { useAuth } from '../app/providers/AuthProvider'
import { Card } from '../shared/components/Card'
import { Button } from '../shared/components/Button'
import { Spinner } from '../shared/components/Spinner'
import { TextField } from '../shared/components/TextField'
import { UploadDropzone } from '../features/dataAnalysis/UploadDropzone'
import type { HttpError } from '../shared/api/http'
import type { StatAnalysisType, StatRunHistoryItem } from '../features/statistics/types'
import { getReportUrl, getStatHistory, runStatistics } from '../features/statistics/statisticsApi'
import { StatResults } from '../features/statistics/StatResults'
import { AiReportPanel } from '../features/ai/AiReportPanel'

const analysisLabels: Record<StatAnalysisType, string> = {
  correlation: 'Correlation Analysis',
  regression: 'Regression Analysis',
  t_test: 'T-Test',
  anova: 'ANOVA',
}

export function StatisticalAnalysisPage() {
  const { token } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [datasetName, setDatasetName] = useState('')
  const [analysisType, setAnalysisType] = useState<StatAnalysisType>('correlation')

  const [xColumn, setXColumn] = useState('')
  const [yColumn, setYColumn] = useState('')
  const [valueColumn, setValueColumn] = useState('')
  const [groupColumn, setGroupColumn] = useState('')
  const [groupA, setGroupA] = useState('')
  const [groupB, setGroupB] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [runId, setRunId] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)

  const [history, setHistory] = useState<StatRunHistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const isReady = Boolean(token && file && !loading)

  const params = useMemo(() => {
    const base: Record<string, string> = {
      analysisType,
    }
    if (datasetName.trim()) base.datasetName = datasetName.trim()

    if (analysisType === 'correlation' || analysisType === 'regression') {
      base.xColumn = xColumn
      base.yColumn = yColumn
    } else if (analysisType === 't_test') {
      base.valueColumn = valueColumn
      base.groupColumn = groupColumn
      base.groupA = groupA
      base.groupB = groupB
    } else {
      base.valueColumn = valueColumn
      base.groupColumn = groupColumn
    }
    return base
  }, [analysisType, datasetName, xColumn, yColumn, valueColumn, groupColumn, groupA, groupB])

  async function refreshHistory() {
    if (!token) return
    setLoadingHistory(true)
    try {
      const res = await getStatHistory(token)
      setHistory(res.items)
    } finally {
      setLoadingHistory(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Statistical Analysis</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload a dataset, choose an analysis type, generate results, and download the report.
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
            {loadingHistory ? 'Loading…' : 'Run history'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setFile(null)
              setResult(null)
              setRunId(null)
              setError(null)
            }}
          >
            New run
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <FlaskConical className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Upload & configure
            </div>

            <UploadDropzone
              disabled={!token || loading}
              onFile={(f) => {
                setFile(f)
                setError(null)
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Dataset name (optional)"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                placeholder="e.g. Experiment A"
              />

              <label className="grid gap-1.5 text-sm">
                <span className="text-slate-700 dark:text-slate-200">Analysis type</span>
                <select
                  value={analysisType}
                  onChange={(e) => setAnalysisType(e.target.value as StatAnalysisType)}
                  className="h-11 rounded-xl border border-white/30 bg-white/55 px-3 text-sm shadow-sm backdrop-blur outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700/40 dark:bg-slate-950/20"
                >
                  <option value="correlation">{analysisLabels.correlation}</option>
                  <option value="regression">{analysisLabels.regression}</option>
                  <option value="t_test">{analysisLabels.t_test}</option>
                  <option value="anova">{analysisLabels.anova}</option>
                </select>
              </label>
            </div>

            {analysisType === 'correlation' || analysisType === 'regression' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="X column (numeric)" value={xColumn} onChange={(e) => setXColumn(e.target.value)} />
                <TextField label="Y column (numeric)" value={yColumn} onChange={(e) => setYColumn(e.target.value)} />
              </div>
            ) : null}

            {analysisType === 't_test' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Value column (numeric)"
                  value={valueColumn}
                  onChange={(e) => setValueColumn(e.target.value)}
                />
                <TextField
                  label="Group column (categorical)"
                  value={groupColumn}
                  onChange={(e) => setGroupColumn(e.target.value)}
                />
                <TextField label="Group A value" value={groupA} onChange={(e) => setGroupA(e.target.value)} />
                <TextField label="Group B value" value={groupB} onChange={(e) => setGroupB(e.target.value)} />
              </div>
            ) : null}

            {analysisType === 'anova' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Value column (numeric)"
                  value={valueColumn}
                  onChange={(e) => setValueColumn(e.target.value)}
                />
                <TextField
                  label="Group column (categorical)"
                  value={groupColumn}
                  onChange={(e) => setGroupColumn(e.target.value)}
                />
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={!isReady}
                onClick={async () => {
                  if (!token || !file) return
                  setLoading(true)
                  setError(null)
                  try {
                    const res = await runStatistics(token, params, file)
                    setRunId(res.runId)
                    setResult(res.result)
                    await refreshHistory()
                  } catch (err) {
                    const e = err as HttpError
                    setError(e.message ?? 'Failed to run analysis')
                  } finally {
                    setLoading(false)
                  }
                }}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" />
                    Running…
                  </>
                ) : (
                  'Generate results'
                )}
              </Button>

              <Button
                variant="ghost"
                disabled={!token || !runId}
                onClick={async () => {
                  if (!token || !runId) return
                  const url = getReportUrl(runId)
                  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
                  const blob = await res.blob()
                  saveAs(blob, `stat-report-${runId}.json`)
                }}
              >
                <Download className="h-4 w-4" />
                Download report
              </Button>
            </div>
          </div>

          <Card className="p-4">
            <div className="text-sm font-semibold">Recent runs</div>
            <div className="mt-3 grid gap-2">
              {history.slice(0, 8).map((h) => (
                <div
                  key={h._id}
                  className="rounded-xl border border-white/30 bg-white/45 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                >
                  <div className="truncate font-medium">{analysisLabels[h.analysisType]}</div>
                  <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {(h.datasetName || h.originalName).slice(0, 42)} • {h.rowCount.toLocaleString()} rows
                  </div>
                </div>
              ))}
              {!history.length ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">No runs yet.</div>
              ) : null}
            </div>
          </Card>
        </div>
      </Card>

      {result ? <StatResults result={result} /> : null}

      <AiReportPanel
        module="statistical"
        token={token}
        sourceId={runId}
        title="AI Report for this statistical run"
      />
    </div>
  )
}

