import { http } from '../../shared/api/http'

export type FinancialReport = {
  _id: string
  reportName?: string
  incomeOriginalName: string
  balanceOriginalName: string
  metrics: {
    revenue: number | null
    expenses: number | null
    netIncome: number | null
    profitMargin: number | null
    currentRatio: number | null
    debtRatio: number | null
    cashFlow: any
    revenueTrend: number | null
    healthScore: number
  }
  charts: any
  createdAt: string
}

export type FinancialHistoryItem = {
  _id: string
  reportName?: string
  incomeOriginalName: string
  balanceOriginalName: string
  createdAt: string
  metrics: { healthScore: number }
}

export async function generateFinancialReport(
  token: string,
  income: File,
  balance: File,
  reportName?: string,
) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  const url = `${baseUrl}/api/financial/generate`

  const form = new FormData()
  form.append('income', income)
  form.append('balance', balance)
  if (reportName) form.append('reportName', reportName)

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
  return json as { reportId: string; report: FinancialReport; previews: any }
}

export async function getFinancialHistory(token: string) {
  return http<{ items: FinancialHistoryItem[] }>('/api/financial/history', { token })
}

export function getFinancialJsonUrl(reportId: string) {
  const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
  return `${baseUrl}/api/financial/${reportId}/report`
}

