import { useMemo, useState } from 'react'
import { FileSpreadsheet, History, UploadCloud } from 'lucide-react'
import { useAuth } from '../app/providers/AuthProvider'
import { Card } from '../shared/components/Card'
import { Button } from '../shared/components/Button'
import { Spinner } from '../shared/components/Spinner'
import { TextField } from '../shared/components/TextField'
import { UploadDropzone } from '../features/dataAnalysis/UploadDropzone'
import { DataTablePreview } from '../features/dataAnalysis/DataTablePreview'
import { DatasetStats } from '../features/dataAnalysis/DatasetStats'
import { ChartsPanel } from '../features/dataAnalysis/ChartsPanel'
import { getUploadHistory, uploadDataset } from '../features/dataAnalysis/dataAnalysisApi'
import type { UploadHistoryItem, UploadResponse } from '../features/dataAnalysis/types'
import type { HttpError } from '../shared/api/http'
import { AiReportPanel } from '../features/ai/AiReportPanel'
import { ExportPanel } from '../features/exports/ExportPanel'

function formatBytes(bytes: number) {
  const units = ['B', 'KB', 'MB', 'GB']
  let v = bytes
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i += 1
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function DataAnalysisPage() {
  const { token } = useAuth()
  const [datasetName, setDatasetName] = useState('')
  const [upload, setUpload] = useState<UploadResponse | null>(null)
  const [history, setHistory] = useState<UploadHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canUpload = Boolean(token && !loading)

  const headerMeta = useMemo(() => {
    if (!upload) return null
    return {
      name: upload.dataset.name,
      rows: upload.dataset.rowCount,
      cols: upload.dataset.columns.length,
    }
  }, [upload])

  async function refreshHistory() {
    if (!token) return
    setLoadingHistory(true)
    try {
      const res = await getUploadHistory(token)
      setHistory(res.items)
    } catch {
      // ignore
    } finally {
      setLoadingHistory(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Data Analysis</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload CSV/XLSX, preview your dataset, compute statistics, and visualize charts.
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
            {loadingHistory ? 'Loading…' : 'Upload history'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setUpload(null)
              setError(null)
            }}
          >
            New upload
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <UploadCloud className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Upload dataset
            </div>

            <UploadDropzone
              disabled={!canUpload}
              onFile={async (file) => {
                if (!token) return
                setError(null)
                setLoading(true)
                try {
                  const res = await uploadDataset(token, file, datasetName || undefined)
                  setUpload(res)
                  await refreshHistory()
                } catch (err) {
                  const e = err as HttpError
                  setError(e.message ?? 'Upload failed')
                } finally {
                  setLoading(false)
                }
              }}
            />

            <div className="max-w-md">
              <TextField
                label="Dataset name (optional)"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                placeholder="e.g. Q2 Sales"
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            {loading ? (
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Spinner className="text-indigo-600" />
                Parsing dataset and computing stats…
              </div>
            ) : null}
          </div>

          <Card className="p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <FileSpreadsheet className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Current dataset
            </div>
            <div className="mt-3 grid gap-2 text-sm">
              {headerMeta ? (
                <>
                  <div className="truncate font-medium">{headerMeta.name}</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {headerMeta.rows.toLocaleString()} rows • {headerMeta.cols} columns
                  </div>
                </>
              ) : (
                <div className="text-slate-600 dark:text-slate-300">No dataset uploaded yet.</div>
              )}
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Recent uploads</div>
              <div className="mt-2 grid gap-2">
                {history.slice(0, 6).map((h) => (
                  <div
                    key={h._id}
                    className="rounded-xl border border-white/30 bg-white/45 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-700/40 dark:bg-slate-950/20"
                  >
                    <div className="truncate font-medium">
                      {h.datasetName ? h.datasetName : h.originalName}
                    </div>
                    <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                      {h.rowCount.toLocaleString()} rows • {h.columns.length} cols • {formatBytes(h.sizeBytes)}
                    </div>
                  </div>
                ))}
                {!history.length ? (
                  <div className="text-xs text-slate-500 dark:text-slate-400">No uploads yet.</div>
                ) : null}
              </div>
            </div>
          </Card>
        </div>
      </Card>

      {upload ? (
        <>
          <div id="data-preview">
            <DataTablePreview columns={upload.dataset.columns} rows={upload.dataset.previewRows} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div id="data-stats">
              <DatasetStats stats={upload.numericStats} />
            </div>
            <div id="data-charts">
              <ChartsPanel dataset={upload.dataset} />
            </div>
          </div>
          <AiReportPanel
            module="data"
            token={token}
            sourceId={upload.uploadId}
            title="AI Report for this dataset"
          />
          <ExportPanel
            token={token}
            module="data"
            sourceId={upload.uploadId}
            captureElementIds={['data-preview', 'data-stats', 'data-charts']}
          />
        </>
      ) : null}
    </div>
  )
}

