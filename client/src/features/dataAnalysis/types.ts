export type NumericStat = {
  column: string
  count: number
  mean: number
  median: number
  mode?: number
  min: number
  max: number
  stdDev: number
}

export type DatasetPreview = {
  name: string
  rowCount: number
  columns: string[]
  previewRows: Record<string, unknown>[]
}

export type UploadResponse = {
  uploadId: string
  dataset: DatasetPreview
  numericStats: NumericStat[]
}

export type UploadHistoryItem = {
  _id: string
  originalName: string
  datasetName?: string
  mimeType: string
  sizeBytes: number
  rowCount: number
  columns: string[]
  createdAt: string
}

