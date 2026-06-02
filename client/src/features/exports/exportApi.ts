import type { AiModule } from '../ai/aiApi'

export type ExportFormat = 'pdf' | 'docx'
export type ExportModule = Extract<AiModule, 'data' | 'swot' | 'financial' | 'rca'>

export async function exportReport(opts: {
  token: string
  module: ExportModule
  sourceId: string
  format: ExportFormat
  assets?: {
    images?: { name?: string; dataUrl: string }[]
    tables?: { title: string; columns: string[]; rows: Record<string, any>[] }[]
  }
}) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  const res = await fetch(`${baseUrl}/api/exports/generate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${opts.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      module: opts.module,
      sourceId: opts.sourceId,
      format: opts.format,
      assets: opts.assets,
    }),
  })

  if (!res.ok) {
    const json = await res.json().catch(() => null)
    throw new Error((json && json.message) || res.statusText || 'Export failed')
  }

  const blob = await res.blob()
  const filename = `${opts.module}-${opts.sourceId}.${opts.format}`
  return { blob, filename }
}

