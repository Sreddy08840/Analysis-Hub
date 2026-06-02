import { http } from '../../shared/api/http'
import type { UploadHistoryItem, UploadResponse } from './types'

export async function uploadDataset(token: string, file: File, datasetName?: string) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  const url = `${baseUrl}/api/data-analysis/upload`

  const form = new FormData()
  form.append('file', file)
  if (datasetName) form.append('datasetName', datasetName)

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })

  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const message = (json && (json.message as string)) || res.statusText || 'Upload failed'
    throw { status: res.status, message, issues: json?.issues }
  }

  return json as UploadResponse
}

export async function getUploadHistory(token: string) {
  return http<{ items: UploadHistoryItem[] }>('/api/data-analysis/history', { token })
}

