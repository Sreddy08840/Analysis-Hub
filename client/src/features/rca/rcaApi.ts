import { http } from '../../shared/api/http'

export type Fishbone = {
  People: string[]
  Process: string[]
  Technology: string[]
  Environment: string[]
  Materials: string[]
  Measurement: string[]
}

export type ActionItem = {
  title: string
  owner?: string
  dueDate?: string
  priority?: 'Low' | 'Medium' | 'High'
}

export type RcaReport = {
  _id: string
  problemStatement: string
  fiveWhys: string[]
  fishbone: Fishbone
  rootCauses: string[]
  recommendations: string[]
  actionPlan: ActionItem[]
  createdAt: string
  updatedAt: string
}

export type RcaHistoryItem = { _id: string; problemStatement: string; createdAt: string }

export async function generateRca(
  token: string,
  input: { problemStatement: string; fiveWhys: string[]; fishbone: Fishbone; actionPlan?: ActionItem[] },
) {
  return http<{ reportId: string; report: RcaReport }>('/api/rca/generate', {
    method: 'POST',
    token,
    body: JSON.stringify(input),
  })
}

export async function getRcaHistory(token: string) {
  return http<{ items: RcaHistoryItem[] }>('/api/rca/history', { token })
}

export function getRcaPdfUrl(reportId: string) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  return `${baseUrl}/api/rca/${reportId}/pdf`
}

