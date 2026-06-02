const dayjs = require('dayjs')

function toNumber(v) {
  if (v == null) return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const s = String(v).trim()
  if (!s) return null
  const n = Number(s.replace(/,/g, '').replace(/\$/g, ''))
  return Number.isFinite(n) ? n : null
}

function normalizeKey(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

function findColumn(columns, candidates) {
  const norm = columns.map((c) => ({ c, n: normalizeKey(c) }))
  for (const cand of candidates) {
    const cn = normalizeKey(cand)
    const hit = norm.find((x) => x.n === cn)
    if (hit) return hit.c
  }
  // loose contains match
  for (const cand of candidates) {
    const cn = normalizeKey(cand)
    const hit = norm.find((x) => x.n.includes(cn))
    if (hit) return hit.c
  }
  return null
}

function parsePeriod(v) {
  const s = String(v || '').trim()
  if (!s) return null
  const d1 = dayjs(s)
  if (d1.isValid()) return d1.toDate()
  // Try common forms: 2024-Q1, Q1 2024, 2024/01
  const q = s.match(/(q[1-4])\s*[- ]?\s*(\d{4})/i) || s.match(/(\d{4})\s*[- ]?\s*(q[1-4])/i)
  if (q) {
    const year = Number(q[2] || q[1])
    const qStr = String(q[1] || q[2]).toLowerCase()
    const quarter = Number(qStr.replace('q', ''))
    const month = (quarter - 1) * 3 + 1
    return new Date(year, month - 1, 1)
  }
  return null
}

function extractTimeSeries(rows, columns) {
  const periodCol =
    findColumn(columns, ['period', 'date', 'month', 'year']) || columns[0] || null

  const revenueCol =
    findColumn(columns, ['revenue', 'total revenue', 'sales', 'net sales', 'income']) ||
    null
  const expenseCol =
    findColumn(columns, ['expenses', 'total expenses', 'costs', 'operating expenses', 'cogs']) ||
    null
  const netIncomeCol =
    findColumn(columns, ['net income', 'profit', 'net profit', 'earnings']) || null

  const points = []
  for (const r of rows) {
    const at = parsePeriod(r[periodCol])
    const revenue = revenueCol ? toNumber(r[revenueCol]) : null
    const expenses = expenseCol ? toNumber(r[expenseCol]) : null
    const netIncome = netIncomeCol ? toNumber(r[netIncomeCol]) : null
    if (!at || (revenue == null && expenses == null && netIncome == null)) continue
    points.push({ at, revenue, expenses, netIncome })
  }

  points.sort((a, b) => a.at.getTime() - b.at.getTime())

  const labels = points.map((p) => dayjs(p.at).format('MMM YYYY'))
  return {
    labels,
    revenue: points.map((p) => p.revenue ?? null),
    expenses: points.map((p) => p.expenses ?? null),
    netIncome: points.map((p) => p.netIncome ?? null),
  }
}

function latestNonNull(arr) {
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    if (arr[i] != null && Number.isFinite(arr[i])) return arr[i]
  }
  return null
}

function computeProfitMargin(netIncome, revenue) {
  if (netIncome == null || revenue == null || revenue === 0) return null
  return netIncome / revenue
}

function extractBalanceMetrics(rows, columns) {
  // Use first row by default, or the last row if multiple
  const row = rows[rows.length - 1] || {}

  const currentAssetsCol = findColumn(columns, ['current assets'])
  const currentLiabilitiesCol = findColumn(columns, ['current liabilities'])
  const totalDebtCol = findColumn(columns, ['total debt', 'debt', 'liabilities'])
  const totalAssetsCol = findColumn(columns, ['total assets', 'assets'])

  const currentAssets = currentAssetsCol ? toNumber(row[currentAssetsCol]) : null
  const currentLiabilities = currentLiabilitiesCol ? toNumber(row[currentLiabilitiesCol]) : null
  const totalDebt = totalDebtCol ? toNumber(row[totalDebtCol]) : null
  const totalAssets = totalAssetsCol ? toNumber(row[totalAssetsCol]) : null

  return { currentAssets, currentLiabilities, totalDebt, totalAssets }
}

function safeRatio(num, den) {
  if (num == null || den == null || den === 0) return null
  return num / den
}

function computeHealthScore({
  profitMargin,
  currentRatio,
  debtRatio,
  revenueTrend,
}) {
  // Score 0..100. Simple heuristic.
  let score = 50

  if (profitMargin != null) score += clamp((profitMargin - 0.1) * 120, -20, 30)
  if (currentRatio != null) score += clamp((currentRatio - 1.5) * 15, -15, 20)
  if (debtRatio != null) score += clamp((0.5 - debtRatio) * 40, -25, 25)

  if (revenueTrend != null) score += clamp(revenueTrend * 20, -20, 20)

  return Math.round(clamp(score, 0, 100))
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x))
}

function computeRevenueTrend(revenueSeries) {
  // trend = last vs first (%)
  const xs = (revenueSeries || []).filter((v) => v != null && Number.isFinite(v))
  if (xs.length < 2) return null
  const first = xs[0]
  const last = xs[xs.length - 1]
  if (first === 0) return null
  return (last - first) / Math.abs(first)
}

function expenseBreakdownFromLatest(rows, columns) {
  // If detailed columns exist, use them; else fallback to "Expenses" column only.
  const candidates = [
    { key: 'COGS', cols: ['cogs', 'cost of goods sold'] },
    { key: 'Operating', cols: ['operating expenses', 'opex'] },
    { key: 'Marketing', cols: ['marketing', 'marketing expense'] },
    { key: 'R&D', cols: ['r&d', 'research', 'research and development'] },
    { key: 'G&A', cols: ['g&a', 'general and administrative'] },
  ]

  const row = rows[rows.length - 1] || {}
  const parts = []
  for (const c of candidates) {
    const col = findColumn(columns, c.cols)
    if (!col) continue
    const v = toNumber(row[col])
    if (v == null) continue
    parts.push({ label: c.key, value: v })
  }

  if (parts.length >= 2) return parts

  const expenseCol = findColumn(columns, ['expenses', 'total expenses', 'costs', 'operating expenses'])
  const total = expenseCol ? toNumber(row[expenseCol]) : null
  if (total == null) return []
  return [{ label: 'Expenses', value: total }]
}

function cashFlowSummary(incomeRows, incomeCols, balanceRows, balanceCols) {
  // Best-effort: if a Cash Flow column exists in either file, use it; else create a simple narrative.
  const incomeCFCol = findColumn(incomeCols, ['cash flow', 'net cash flow', 'operating cash flow'])
  const balanceCashCol = findColumn(balanceCols, ['cash', 'cash and cash equivalents'])

  const incomeLatest = incomeRows[incomeRows.length - 1] || {}
  const balanceLatest = balanceRows[balanceRows.length - 1] || {}

  const cf = incomeCFCol ? toNumber(incomeLatest[incomeCFCol]) : null
  const cash = balanceCashCol ? toNumber(balanceLatest[balanceCashCol]) : null

  if (cf != null) return { netCashFlow: cf, narrative: 'Cash flow extracted from statement.' }
  if (cash != null) return { cashOnHand: cash, narrative: 'Cash on hand extracted from balance sheet.' }
  return { narrative: 'Cash flow summary not found in uploaded statements. Add a cash flow column to improve this.' }
}

function buildFinancialReport({ income, balance }) {
  const incomeSeries = extractTimeSeries(income.rows, income.columns)
  const revenue = latestNonNull(incomeSeries.revenue)
  const netIncome = latestNonNull(incomeSeries.netIncome)
  const expenses = latestNonNull(incomeSeries.expenses)

  const profitMargin = computeProfitMargin(netIncome, revenue)
  const revenueTrend = computeRevenueTrend(incomeSeries.revenue)

  const bal = extractBalanceMetrics(balance.rows, balance.columns)
  const currentRatio = safeRatio(bal.currentAssets, bal.currentLiabilities)
  const debtRatio = safeRatio(bal.totalDebt, bal.totalAssets)

  const expenseBreakdown = expenseBreakdownFromLatest(income.rows, income.columns)
  const cashFlow = cashFlowSummary(income.rows, income.columns, balance.rows, balance.columns)

  const healthScore = computeHealthScore({ profitMargin, currentRatio, debtRatio, revenueTrend })

  return {
    metrics: {
      revenue,
      expenses,
      netIncome,
      profitMargin,
      currentRatio,
      debtRatio,
      cashFlow,
      revenueTrend,
      healthScore,
    },
    charts: {
      revenueTrend: {
        labels: incomeSeries.labels,
        revenue: incomeSeries.revenue,
        expenses: incomeSeries.expenses,
        netIncome: incomeSeries.netIncome,
      },
      expenseBreakdown: {
        labels: expenseBreakdown.map((x) => x.label),
        values: expenseBreakdown.map((x) => x.value),
      },
      healthScore: {
        score: healthScore,
      },
    },
  }
}

module.exports = { buildFinancialReport }

