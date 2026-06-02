function uniq(items) {
  const out = []
  const seen = new Set()
  for (const x of items) {
    const s = String(x || '').trim()
    if (!s) continue
    const k = s.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(s)
  }
  return out
}

function normalizeFishbone(fb) {
  const base = {
    People: [],
    Process: [],
    Technology: [],
    Environment: [],
    Materials: [],
    Measurement: [],
  }
  const src = fb && typeof fb === 'object' ? fb : {}
  for (const k of Object.keys(base)) base[k] = uniq(src[k] || [])
  return base
}

function generateRootCauses({ problemStatement, fiveWhys, fishbone }) {
  const causes = []
  const whys = (fiveWhys || []).map((w) => String(w || '').trim()).filter(Boolean)
  if (whys.length) causes.push(whys[whys.length - 1])

  // pull top fishbone items (first 1-2 of each category)
  const fb = normalizeFishbone(fishbone)
  for (const [k, arr] of Object.entries(fb)) {
    for (const it of arr.slice(0, 2)) causes.push(`${k}: ${it}`)
  }

  const inferred = inferHeuristicCauses(problemStatement)
  causes.push(...inferred)

  return uniq(causes).slice(0, 10)
}

function inferHeuristicCauses(problemStatement) {
  const p = String(problemStatement || '').toLowerCase()
  const out = []
  if (p.includes('delay') || p.includes('late') || p.includes('slow')) out.push('Process bottlenecks or unclear handoffs')
  if (p.includes('bug') || p.includes('error') || p.includes('crash')) out.push('Insufficient testing or release controls')
  if (p.includes('cost') || p.includes('over budget')) out.push('Poor estimation or scope changes')
  if (p.includes('quality') || p.includes('defect')) out.push('Missing quality checks and clear acceptance criteria')
  if (p.includes('customer') || p.includes('churn')) out.push('Misaligned product expectations and feedback loops')
  return out
}

function generateRecommendations({ rootCauses }) {
  const recs = []
  for (const c of rootCauses || []) {
    const s = String(c).toLowerCase()
    if (s.includes('process')) recs.push('Map the process, define owners, and add a lightweight review/checklist at key handoffs.')
    if (s.includes('testing') || s.includes('release') || s.includes('bug')) recs.push('Add automated tests, staging validation, and a clear rollback plan for releases.')
    if (s.includes('quality')) recs.push('Introduce measurable acceptance criteria and QA gates (sampling, peer review).')
    if (s.includes('estimation') || s.includes('scope') || s.includes('cost')) recs.push('Use milestone-based planning with scope control and explicit change management.')
    if (s.includes('customer')) recs.push('Run customer interviews, track leading indicators, and iterate with feedback loops.')
    if (s.includes('technology')) recs.push('Stabilize critical dependencies and add monitoring/alerting for early detection.')
  }
  recs.push('Define 2–3 leading metrics and review weekly until the issue stabilizes.')
  return uniq(recs).slice(0, 10)
}

function generateActionPlan({ rootCauses, problemStatement }) {
  const causes = rootCauses || []
  const p = String(problemStatement || '').slice(0, 120)
  const items = []

  items.push({
    title: `Document the RCA for: ${p}${p.length >= 120 ? '…' : ''}`,
    owner: '',
    dueDate: 'This week',
    priority: 'High',
  })

  if (causes.some((c) => String(c).toLowerCase().includes('process'))) {
    items.push({ title: 'Create process map + checklist for handoffs', owner: '', dueDate: '2 weeks', priority: 'High' })
  }
  if (causes.some((c) => String(c).toLowerCase().includes('testing') || String(c).toLowerCase().includes('bug'))) {
    items.push({ title: 'Add automated test coverage for critical paths', owner: '', dueDate: '2–4 weeks', priority: 'High' })
  }
  items.push({ title: 'Define metrics and weekly review cadence', owner: '', dueDate: '1 week', priority: 'Medium' })

  return items.slice(0, 8)
}

module.exports = {
  normalizeFishbone,
  generateRootCauses,
  generateRecommendations,
  generateActionPlan,
}

