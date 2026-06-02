import { http } from '../../shared/api/http'

export type SwotReport = {
  _id: string
  businessName: string
  industry: string
  goals: string
  strengths: string[]
  weaknesses: string[]
  opportunities: string[]
  threats: string[]
  createdAt: string
  updatedAt: string
}

export type SwotHistoryItem = { _id: string; businessName: string; industry: string; createdAt: string }

export async function generateSwot(
  token: string,
  input: { businessName: string; industry: string; goals: string },
) {
  return http<{ reportId: string; report: SwotReport }>('/api/swot/generate', {
    method: 'POST',
    token,
    body: JSON.stringify(input),
  })
}

export async function getSwotHistory(token: string) {
  return http<{ items: SwotHistoryItem[] }>('/api/swot/history', { token })
}

export function getSwotPdfUrl(reportId: string) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  return `${baseUrl}/api/swot/${reportId}/pdf`
}

