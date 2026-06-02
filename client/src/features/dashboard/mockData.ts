export type RecentAnalysis = {
  id: string
  title: string
  type: 'Data' | 'Statistical' | 'SWOT' | 'Root Cause' | 'Market' | 'Financial'
  createdAt: string
  status: 'Completed' | 'Draft' | 'Running'
}

export type ActivityItem = {
  id: string
  label: string
  meta: string
  at: string
}

export const recentAnalyses: RecentAnalysis[] = [
  {
    id: 'a1',
    title: 'Q2 Sales — Trend review',
    type: 'Financial',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    status: 'Completed',
  },
  {
    id: 'a2',
    title: 'Competitor positioning notes',
    type: 'Market',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    status: 'Draft',
  },
  {
    id: 'a3',
    title: 'Customer churn RCA',
    type: 'Root Cause',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    status: 'Completed',
  },
  {
    id: 'a4',
    title: 'Funnel conversion stats',
    type: 'Statistical',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    status: 'Running',
  },
]

export const activityTimeline: ActivityItem[] = [
  {
    id: 't1',
    label: 'Signed in',
    meta: 'Session authenticated',
    at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    id: 't2',
    label: 'Saved report',
    meta: '“Customer churn RCA”',
    at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 't3',
    label: 'Uploaded dataset',
    meta: '“sales_q2.csv”',
    at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
  {
    id: 't4',
    label: 'Created analysis',
    meta: '“Competitor positioning notes”',
    at: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
  },
]

export const analysisDistribution = {
  labels: ['Data', 'Statistical', 'SWOT', 'Root Cause', 'Market', 'Financial'],
  values: [12, 8, 4, 6, 9, 11],
}

export const monthlyUsage = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  reports: [4, 6, 7, 10, 9, 12, 14, 11, 13, 15, 16, 18],
  datasets: [1, 2, 3, 3, 4, 5, 6, 5, 6, 7, 7, 8],
}

