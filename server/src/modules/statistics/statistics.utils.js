const { jStat } = require('jstat')
const { MAX_COLUMNS, MAX_PREVIEW_ROWS } = require('../dataAnalysis/dataAnalysis.utils')

function toNumber(v) {
  if (v == null) return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const s = String(v).trim()
  if (!s) return null
  const n = Number(s.replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function pickPreview(rows, columns) {
  const cols = columns.slice(0, MAX_COLUMNS)
  const previewRows = rows.slice(0, MAX_PREVIEW_ROWS).map((r) => {
    const o = {}
    for (const c of cols) o[c] = r[c]
    return o
  })
  return { columns: cols, previewRows }
}

function mean(xs) {
  if (!xs.length) return NaN
  return xs.reduce((a, b) => a + b, 0) / xs.length
}

function variance(xs) {
  if (xs.length <= 1) return 0
  const m = mean(xs)
  let s = 0
  for (const x of xs) s += (x - m) ** 2
  return s / (xs.length - 1)
}

function pearsonCorrelation(x, y) {
  const n = Math.min(x.length, y.length)
  if (n < 3) return { r: NaN, n }

  const mx = mean(x)
  const my = mean(y)
  let num = 0
  let sx = 0
  let sy = 0
  for (let i = 0; i < n; i += 1) {
    const dx = x[i] - mx
    const dy = y[i] - my
    num += dx * dy
    sx += dx * dx
    sy += dy * dy
  }
  const den = Math.sqrt(sx * sy)
  const r = den === 0 ? NaN : num / den
  return { r, n }
}

function correlationAnalysis(rows, xCol, yCol) {
  const pairs = []
  const x = []
  const y = []
  for (const r of rows) {
    const xv = toNumber(r[xCol])
    const yv = toNumber(r[yCol])
    if (xv == null || yv == null) continue
    x.push(xv)
    y.push(yv)
    if (pairs.length < 800) pairs.push({ x: xv, y: yv })
  }

  const { r, n } = pearsonCorrelation(x, y)
  const df = n - 2
  let pValue = NaN
  if (Number.isFinite(r) && n >= 3) {
    const t = (r * Math.sqrt(df)) / Math.sqrt(1 - r * r)
    pValue = 2 * (1 - jStat.studentt.cdf(Math.abs(t), df))
  }

  return {
    summary: {
      type: 'correlation',
      x: xCol,
      y: yCol,
      n,
      r,
      pValue,
    },
    chart: {
      kind: 'scatter',
      points: pairs,
      xLabel: xCol,
      yLabel: yCol,
    },
  }
}

function linearRegression(rows, xCol, yCol) {
  const xs = []
  const ys = []
  for (const r of rows) {
    const xv = toNumber(r[xCol])
    const yv = toNumber(r[yCol])
    if (xv == null || yv == null) continue
    xs.push(xv)
    ys.push(yv)
  }

  const n = Math.min(xs.length, ys.length)
  if (n < 3) {
    return {
      summary: { type: 'regression', x: xCol, y: yCol, n, slope: NaN, intercept: NaN, r2: NaN },
      chart: { kind: 'scatter+line', points: [], line: [] },
    }
  }

  const mx = mean(xs)
  const my = mean(ys)
  let sxy = 0
  let sxx = 0
  for (let i = 0; i < n; i += 1) {
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) ** 2
  }
  const slope = sxx === 0 ? NaN : sxy / sxx
  const intercept = my - slope * mx

  // r2
  let ssTot = 0
  let ssRes = 0
  for (let i = 0; i < n; i += 1) {
    const yHat = intercept + slope * xs[i]
    ssTot += (ys[i] - my) ** 2
    ssRes += (ys[i] - yHat) ** 2
  }
  const r2 = ssTot === 0 ? NaN : 1 - ssRes / ssTot

  const points = []
  for (let i = 0; i < n && points.length < 800; i += 1) points.push({ x: xs[i], y: ys[i] })

  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const line = [
    { x: minX, y: intercept + slope * minX },
    { x: maxX, y: intercept + slope * maxX },
  ]

  return {
    summary: { type: 'regression', x: xCol, y: yCol, n, slope, intercept, r2 },
    chart: { kind: 'scatter+line', points, line, xLabel: xCol, yLabel: yCol },
  }
}

function tTest(rows, valueCol, groupCol, groupA, groupB) {
  const a = []
  const b = []
  for (const r of rows) {
    const g = String(r[groupCol] ?? '').trim()
    const v = toNumber(r[valueCol])
    if (v == null) continue
    if (g === groupA) a.push(v)
    else if (g === groupB) b.push(v)
  }

  const na = a.length
  const nb = b.length
  const ma = mean(a)
  const mb = mean(b)
  const va = variance(a)
  const vb = variance(b)

  // Welch's t-test
  const se = Math.sqrt(va / na + vb / nb)
  const t = se === 0 ? NaN : (ma - mb) / se
  const dfNum = (va / na + vb / nb) ** 2
  const dfDen = (va * va) / (na * na * (na - 1)) + (vb * vb) / (nb * nb * (nb - 1))
  const df = dfDen === 0 ? NaN : dfNum / dfDen
  const pValue =
    Number.isFinite(t) && Number.isFinite(df) ? 2 * (1 - jStat.studentt.cdf(Math.abs(t), df)) : NaN

  return {
    summary: {
      type: 't_test',
      value: valueCol,
      group: groupCol,
      groupA,
      groupB,
      nA: na,
      nB: nb,
      meanA: ma,
      meanB: mb,
      t,
      df,
      pValue,
    },
    chart: {
      kind: 'bar',
      labels: [groupA, groupB],
      values: [ma, mb],
      yLabel: valueCol,
    },
  }
}

function anova(rows, valueCol, groupCol) {
  const groups = new Map()
  for (const r of rows) {
    const g = String(r[groupCol] ?? '').trim()
    const v = toNumber(r[valueCol])
    if (!g || v == null) continue
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g).push(v)
  }

  const labels = [...groups.keys()].slice(0, 10)
  const arrays = labels.map((k) => groups.get(k))

  const all = arrays.flat()
  const grandMean = mean(all)

  let ssBetween = 0
  let ssWithin = 0
  for (let i = 0; i < labels.length; i += 1) {
    const xs = arrays[i]
    const m = mean(xs)
    ssBetween += xs.length * (m - grandMean) ** 2
    for (const x of xs) ssWithin += (x - m) ** 2
  }

  const k = labels.length
  const n = all.length
  const df1 = k - 1
  const df2 = n - k
  const msBetween = df1 > 0 ? ssBetween / df1 : NaN
  const msWithin = df2 > 0 ? ssWithin / df2 : NaN
  const f = msWithin === 0 ? NaN : msBetween / msWithin
  const pValue =
    Number.isFinite(f) && df1 > 0 && df2 > 0 ? 1 - jStat.centralF.cdf(f, df1, df2) : NaN

  const means = arrays.map((xs) => mean(xs))

  return {
    summary: {
      type: 'anova',
      value: valueCol,
      group: groupCol,
      groups: labels,
      n,
      df1,
      df2,
      f,
      pValue,
    },
    chart: {
      kind: 'bar',
      labels,
      values: means,
      yLabel: valueCol,
    },
  }
}

module.exports = {
  toNumber,
  pickPreview,
  correlationAnalysis,
  linearRegression,
  tTest,
  anova,
}

