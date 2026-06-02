const { parse } = require('csv-parse/sync')
const XLSX = require('xlsx')

const MAX_PREVIEW_ROWS = 200
const MAX_COLUMNS = 60

function sanitizeHeader(h, idx) {
  const s = String(h ?? '').trim()
  return s ? s : `Column ${idx + 1}`
}

function normalizeHeaders(headers) {
  const seen = new Map()
  return headers.map((h, idx) => {
    const base = sanitizeHeader(h, idx)
    const count = (seen.get(base) || 0) + 1
    seen.set(base, count)
    return count === 1 ? base : `${base} (${count})`
  })
}

function toNumber(v) {
  if (v == null) return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const s = String(v).trim()
  if (!s) return null
  const n = Number(s.replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function computeNumericStats(rows, columns) {
  const stats = []

  for (const col of columns) {
    // Welford + min/max, plus store values for median/mode
    let n = 0
    let mean = 0
    let m2 = 0
    let min = Infinity
    let max = -Infinity
    const values = []

    for (const r of rows) {
      const x = toNumber(r[col])
      if (x == null) continue
      n += 1
      const delta = x - mean
      mean += delta / n
      const delta2 = x - mean
      m2 += delta * delta2
      if (x < min) min = x
      if (x > max) max = x
      values.push(x)
    }

    if (n === 0) continue

    values.sort((a, b) => a - b)
    const mid = Math.floor(values.length / 2)
    const median = values.length % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid]

    // Mode (skip if too many unique values)
    let mode = null
    if (values.length <= 5000) {
      const counts = new Map()
      let bestVal = values[0]
      let bestCount = 0
      for (const v of values) {
        const c = (counts.get(v) || 0) + 1
        counts.set(v, c)
        if (c > bestCount) {
          bestCount = c
          bestVal = v
        }
      }
      mode = bestVal
    }

    const variance = n > 1 ? m2 / (n - 1) : 0
    const stdDev = Math.sqrt(variance)

    stats.push({
      column: col,
      count: n,
      mean,
      median,
      mode: mode === null ? undefined : mode,
      min,
      max,
      stdDev,
    })
  }

  return stats
}

function parseCsv(buffer) {
  const records = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  })
  const columns = records.length > 0 ? Object.keys(records[0]) : []
  return { rows: records, columns }
}

function parseXlsx(buffer) {
  const wb = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = wb.SheetNames[0]
  const ws = wb.Sheets[sheetName]

  const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
  const headerRow = raw[0] || []
  const headers = normalizeHeaders(headerRow).slice(0, MAX_COLUMNS)

  const rows = []
  for (let i = 1; i < raw.length; i += 1) {
    const arr = raw[i] || []
    const obj = {}
    for (let c = 0; c < headers.length; c += 1) obj[headers[c]] = arr[c] ?? ''
    rows.push(obj)
  }

  return { rows, columns: headers }
}

function parseUpload(file) {
  const mime = file.mimetype || ''
  const name = file.originalname || ''
  const ext = name.split('.').pop()?.toLowerCase()

  if (mime.includes('sheet') || ext === 'xlsx' || ext === 'xls') return parseXlsx(file.buffer)
  return parseCsv(file.buffer)
}

function buildPreview(rows, columns) {
  const safeColumns = columns.slice(0, MAX_COLUMNS)
  const previewRows = rows.slice(0, MAX_PREVIEW_ROWS).map((r) => {
    const o = {}
    for (const c of safeColumns) o[c] = r[c]
    return o
  })
  return { columns: safeColumns, previewRows, previewRowCount: previewRows.length }
}

module.exports = {
  computeNumericStats,
  parseUpload,
  buildPreview,
  MAX_PREVIEW_ROWS,
  MAX_COLUMNS,
}

