const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')

const UploadHistory = require('../../models/UploadHistory')
const FinancialReport = require('../../models/FinancialReport')
const SwotReport = require('../../models/SwotReport')
const RcaReport = require('../../models/RcaReport')
const AiReport = require('../../models/AiReport')

const { buildDocxBuffer, buildPdfBuffer } = require('./export.utils')

const schema = z.object({
  module: z.enum(['data', 'swot', 'financial', 'rca']),
  sourceId: z.string().min(1),
  format: z.enum(['pdf', 'docx']),
  assets: z
    .object({
      images: z
        .array(
          z.object({
            name: z.string().optional(),
            dataUrl: z.string().min(10),
          }),
        )
        .optional(),
      tables: z
        .array(
          z.object({
            title: z.string(),
            columns: z.array(z.string()),
            rows: z.array(z.record(z.any())),
          }),
        )
        .optional(),
    })
    .optional(),
})

async function getLatestAi(userId, module, sourceId) {
  return AiReport.findOne({ userId, module, sourceId }).sort({ createdAt: -1 })
}

function makeExportRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.post('/generate', auth, async (req, res, next) => {
    try {
      const { module, sourceId, format, assets } = schema.parse(req.body ?? {})
      const query = { _id: sourceId, userId: req.auth.userId }

      let source
      if (module === 'data') source = await UploadHistory.findOne(query)
      else if (module === 'swot') source = await SwotReport.findOne(query)
      else if (module === 'rca') source = await RcaReport.findOne(query)
      else source = await FinancialReport.findOne(query)

      if (!source) return res.status(404).json({ message: 'Source report not found' })

      const ai = await getLatestAi(req.auth.userId, module, source._id)
      const executiveSummary =
        ai?.report?.executiveSummary ||
        (module === 'swot'
          ? `SWOT analysis for ${source.businessName} in ${source.industry}.`
          : module === 'financial'
            ? `Financial analysis based on uploaded Income Statement and Balance Sheet.`
            : module === 'data'
              ? `Data analysis summary for dataset with ${source.rowCount} rows and ${source.columns.length} columns.`
              : `Root Cause Analysis for: ${String(source.problemStatement).slice(0, 140)}.`)

      const title =
        module === 'swot'
          ? `SWOT Report — ${source.businessName}`
          : module === 'financial'
            ? `Financial Report — ${source.reportName || 'Analysis'}`
            : module === 'data'
              ? `Data Analysis Report — ${source.datasetName || source.originalName}`
              : `Root Cause Analysis Report`

      const sections = []

      if (module === 'swot') {
        sections.push({ title: 'Business', kind: 'text', body: `${source.businessName} • ${source.industry}` })
        sections.push({ title: 'Goals', kind: 'text', body: source.goals })
        sections.push({ title: 'Strengths', kind: 'bullets', items: source.strengths })
        sections.push({ title: 'Weaknesses', kind: 'bullets', items: source.weaknesses })
        sections.push({ title: 'Opportunities', kind: 'bullets', items: source.opportunities })
        sections.push({ title: 'Threats', kind: 'bullets', items: source.threats })
      } else if (module === 'financial') {
        const m = source.metrics || {}
        sections.push({ title: 'Key metrics', kind: 'text', body: JSON.stringify(m, null, 2) })
      } else if (module === 'data') {
        sections.push({
          title: 'Dataset',
          kind: 'text',
          body: `Rows: ${source.rowCount}\nColumns: ${source.columns.length}\nName: ${source.datasetName || source.originalName}`,
        })
        sections.push({
          title: 'Numeric statistics (summary)',
          kind: 'text',
          body: JSON.stringify(source.numericStats || [], null, 2),
        })
      } else {
        sections.push({ title: 'Problem statement', kind: 'text', body: source.problemStatement })
        sections.push({ title: 'Five Whys', kind: 'bullets', items: source.fiveWhys })
        sections.push({ title: 'Root causes', kind: 'bullets', items: source.rootCauses })
        sections.push({ title: 'Recommendations', kind: 'bullets', items: source.recommendations })
      }

      const payload = {
        title,
        executiveSummary,
        sections,
        tables: assets?.tables || [],
        images: assets?.images || [],
        ai: ai?.report || null,
      }

      const buffer =
        format === 'pdf' ? await buildPdfBuffer(payload) : await buildDocxBuffer(payload)

      res.setHeader('Content-Type', format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
      res.setHeader('Content-Disposition', `attachment; filename=\"${module}-${source._id}.${format}\"`)
      return res.status(200).send(buffer)
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeExportRouter }

