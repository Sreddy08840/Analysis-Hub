export type StatAnalysisType = 'correlation' | 'regression' | 't_test' | 'anova'

export type StatRunHistoryItem = {
  _id: string
  analysisType: StatAnalysisType
  datasetName?: string
  originalName: string
  rowCount: number
  columns: string[]
  createdAt: string
}

export type DatasetPreview = {
  name: string
  rowCount: number
  columns: string[]
  previewRows: Record<string, unknown>[]
}

export type CorrelationSummary = {
  type: 'correlation'
  x: string
  y: string
  n: number
  r: number
  pValue: number
}

export type RegressionSummary = {
  type: 'regression'
  x: string
  y: string
  n: number
  slope: number
  intercept: number
  r2: number
}

export type TTestSummary = {
  type: 't_test'
  value: string
  group: string
  groupA: string
  groupB: string
  nA: number
  nB: number
  meanA: number
  meanB: number
  t: number
  df: number
  pValue: number
}

export type AnovaSummary = {
  type: 'anova'
  value: string
  group: string
  groups: string[]
  n: number
  df1: number
  df2: number
  f: number
  pValue: number
}

export type StatResult =
  | { summary: CorrelationSummary; chart: any }
  | { summary: RegressionSummary; chart: any }
  | { summary: TTestSummary; chart: any }
  | { summary: AnovaSummary; chart: any }

export type RunResponse = {
  runId: string
  dataset: DatasetPreview
  result: StatResult
}

