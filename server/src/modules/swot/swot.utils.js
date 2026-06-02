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

function inferKeywords(goals) {
  const g = String(goals || '').toLowerCase()
  const keys = []
  if (g.includes('growth') || g.includes('scale') || g.includes('expand')) keys.push('growth')
  if (g.includes('cost') || g.includes('reduce') || g.includes('optimiz')) keys.push('efficiency')
  if (g.includes('customer') || g.includes('retention') || g.includes('churn')) keys.push('customer')
  if (g.includes('brand') || g.includes('marketing')) keys.push('brand')
  if (g.includes('product') || g.includes('feature')) keys.push('product')
  if (g.includes('quality') || g.includes('reliab')) keys.push('quality')
  if (g.includes('compliance') || g.includes('security')) keys.push('compliance')
  if (g.includes('profit') || g.includes('revenue') || g.includes('margin')) keys.push('finance')
  return keys
}

function generateSwot({ businessName, industry, goals }) {
  const name = String(businessName || '').trim() || 'Your business'
  const ind = String(industry || '').trim() || 'your industry'
  const goalKeys = inferKeywords(goals)

  const strengths = uniq([
    `Clear positioning in ${ind}`,
    'Ability to iterate quickly and learn from feedback',
    'Strong focus on measurable outcomes',
    goalKeys.includes('customer') ? 'Customer-centric approach and service mindset' : '',
    goalKeys.includes('quality') ? 'Commitment to quality and reliability' : '',
    goalKeys.includes('product') ? 'Product-led innovation culture' : '',
  ])

  const weaknesses = uniq([
    'Limited historical data to validate assumptions',
    'Process maturity still evolving',
    goalKeys.includes('growth') ? 'Scaling operations may strain team capacity' : '',
    goalKeys.includes('brand') ? 'Brand awareness may be lower than established competitors' : '',
    goalKeys.includes('finance') ? 'Financial forecasting may be sensitive to volatility' : '',
  ])

  const opportunities = uniq([
    `Growing demand trends within ${ind}`,
    'New distribution channels (partnerships, marketplaces, integrations)',
    goalKeys.includes('growth') ? 'Expansion into adjacent markets or regions' : '',
    goalKeys.includes('efficiency') ? 'Automation and workflow optimization to improve margins' : '',
    goalKeys.includes('customer') ? 'Retention programs and upsell opportunities' : '',
  ])

  const threats = uniq([
    'Competitive pressure from incumbents and fast-moving startups',
    'Economic uncertainty affecting budgets and purchasing behavior',
    goalKeys.includes('compliance') ? 'Regulatory/compliance changes increasing overhead' : '',
    'Data privacy expectations and security risks',
    `${name} may face churn if switching costs are low`,
  ])

  return { strengths, weaknesses, opportunities, threats }
}

module.exports = { generateSwot }

