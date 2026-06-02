import { useMemo, useState } from 'react'
import html2canvas from 'html2canvas'
import { Download } from 'lucide-react'
import { saveAs } from 'file-saver'
import { Card } from '../../shared/components/Card'
import { Button } from '../../shared/components/Button'
import { Spinner } from '../../shared/components/Spinner'
import { exportReport, type ExportFormat, type ExportModule } from './exportApi'

export function ExportPanel({
  token,
  module,
  sourceId,
  captureElementIds = [],
  title = 'Export report',
}: {
  token: string | null
  module: ExportModule
  sourceId: string | null
  captureElementIds?: string[]
  title?: string
}) {
  const [loading, setLoading] = useState<ExportFormat | null>(null)
  const disabled = !token || !sourceId || loading !== null

  const canCapture = useMemo(() => captureElementIds.length > 0, [captureElementIds.length])

  async function captureImages() {
    const images: { name: string; dataUrl: string }[] = []
    for (const id of captureElementIds) {
      const el = document.getElementById(id)
      if (!el) continue
      const canvas = await html2canvas(el, { backgroundColor: null, scale: 2 })
      images.push({ name: id, dataUrl: canvas.toDataURL('image/png') })
    }
    return images
  }

  async function run(format: ExportFormat) {
    if (!token || !sourceId) return
    setLoading(format)
    try {
      const images = canCapture ? await captureImages() : []
      const { blob, filename } = await exportReport({ token, module, sourceId, format, assets: { images } })
      saveAs(blob, filename)
    } finally {
      setLoading(null)
    }
  }

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Export as PDF or DOCX with branding, executive summary, and captured charts/tables.
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={disabled} onClick={() => void run('pdf')}>
            {loading === 'pdf' ? (
              <>
                <Spinner size="sm" /> Exporting…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" /> Export PDF
              </>
            )}
          </Button>
          <Button variant="secondary" disabled={disabled} onClick={() => void run('docx')}>
            {loading === 'docx' ? (
              <>
                <Spinner size="sm" /> Exporting…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" /> Export DOCX
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  )
}

