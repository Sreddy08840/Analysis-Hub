import { http } from '../../shared/api/http'
import type { User } from '../../shared/types/user'

export type AdminAnalytics = {
  users: { total: number; active: number }
  reports: {
    uploads: number
    statisticalRuns: number
    swot: number
    rca: number
    financial: number
    ai: number
  }
}

export async function getAnalytics(token: string) {
  return http<AdminAnalytics>('/api/admin/analytics', { token })
}

export async function getUsers(token: string) {
  return http<{ users: User[] }>('/api/admin/users', { token })
}

export async function updateUser(token: string, id: string, patch: Partial<Pick<User, 'role' | 'isActive'>>) {
  return http<{ user: User }>(`/api/admin/users/${id}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(patch),
  })
}

export async function getReports(token: string) {
  return http<any>('/api/admin/reports', { token })
}

export async function deleteReport(token: string, module: string, id: string) {
  return http<{ ok: true }>('/api/admin/reports/delete', {
    method: 'POST',
    token,
    body: JSON.stringify({ module, id }),
  })
}

