import { http } from '../../shared/api/http'

export type AiModule = 'data' | 'statistical' | 'swot' | 'rca' | 'financial'

export type AiReport = {
  _id: string
  module: AiModule
  sourceId: string
  report: {
    executiveSummary: string
    recommendations: string[]
    insights: string[]
    riskAssessment: string[]
  }
  model?: string
  createdAt: string
}

export async function generateAiReport(token: string, module: AiModule, sourceId: string) {
  return http<{ aiReportId: string; report: AiReport }>('/api/ai/generate', {
    method: 'POST',
    token,
    body: JSON.stringify({ module, sourceId }),
  })
}

export async function getAiReport(token: string, id: string) {
  return http<{ report: AiReport }>(`/api/ai/${id}`, { token })
}

