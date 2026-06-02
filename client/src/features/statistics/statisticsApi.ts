import { http } from '../../shared/api/http'
import type { RunResponse, StatRunHistoryItem } from './types'

export async function runStatistics(token: string, body: Record<string, string>, file: File) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  const url = `${baseUrl}/api/statistics/run`

  const form = new FormData()
  form.append('file', file)
  for (const [k, v] of Object.entries(body)) form.append(k, v)

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const message = (json && (json.message as string)) || res.statusText || 'Request failed'
    throw { status: res.status, message, issues: json?.issues }
  }
  return json as RunResponse
}

export async function getStatHistory(token: string) {
  return http<{ items: StatRunHistoryItem[] }>('/api/statistics/history', { token })
}

export function getReportUrl(runId: string) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  return `${baseUrl}/api/statistics/runs/${runId}/report`
}

