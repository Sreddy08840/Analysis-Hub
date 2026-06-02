const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')

const UploadHistory = require('../../models/UploadHistory')
const StatRun = require('../../models/StatRun')
const SwotReport = require('../../models/SwotReport')
const RcaReport = require('../../models/RcaReport')
const FinancialReport = require('../../models/FinancialReport')
const AiReport = require('../../models/AiReport')

const { groqChat } = require('./groq.client')

const generateSchema = z.object({
  module: z.enum(['data', 'statistical', 'swot', 'rca', 'financial']),
  sourceId: z.string().min(1),
})

function buildContext({ module, source }) {
  if (module === 'data') {
    return {
      title: source.datasetName || source.originalName,
      type: 'Data Analysis',
      payload: {
        rowCount: source.rowCount,
        columns: source.columns,
        numericStats: source.numericStats,
      },
    }
  }
  if (module === 'statistical') {
    return {
      title: source.datasetName || source.originalName,
      type: 'Statistical Analysis',
      payload: {
        analysisType: source.analysisType,
        rowCount: source.rowCount,
        columns: source.columns,
        params: source.params,
        summary: source.summary,
      },
    }
  }
  if (module === 'swot') {
    return {
      title: source.businessName,
      type: 'SWOT Analysis',
      payload: {
        businessName: source.businessName,
        industry: source.industry,
        goals: source.goals,
        strengths: source.strengths,
        weaknesses: source.weaknesses,
        opportunities: source.opportunities,
        threats: source.threats,
      },
    }
  }
  if (module === 'rca') {
    return {
      title: source.problemStatement.slice(0, 80),
      type: 'Root Cause Analysis',
      payload: {
        problemStatement: source.problemStatement,
        fiveWhys: source.fiveWhys,
        fishbone: source.fishbone,
        rootCauses: source.rootCauses,
        recommendations: source.recommendations,
        actionPlan: source.actionPlan,
      },
    }
  }
  return {
    title: source.reportName || 'Financial report',
    type: 'Financial Analysis',
    payload: {
      reportName: source.reportName,
      metrics: source.metrics,
      charts: source.charts,
    },
  }
}

function normalizeAiReport(obj) {
  const report = obj?.report || obj
  const executiveSummary = String(report?.executiveSummary || '').trim()
  if (!executiveSummary) {
    const err = new Error('AI response missing executiveSummary')
    err.status = 502
    throw err
  }

  const toList = (x) =>
    Array.isArray(x) ? x.map((s) => String(s).trim()).filter(Boolean).slice(0, 12) : []

  return {
    executiveSummary,
    recommendations: toList(report?.recommendations),
    insights: toList(report?.insights),
    riskAssessment: toList(report?.riskAssessment),
  }
}

function makeAiRouter({ jwtSecret, groqApiKey, groqModel }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await AiReport.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select('_id module sourceId model createdAt report.executiveSummary')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id', auth, async (req, res, next) => {
    try {
      const doc = await AiReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'AI report not found' })
      return res.status(200).json({ report: doc })
    } catch (err) {
      return next(err)
    }
  })

  router.post('/generate', auth, async (req, res, next) => {
    try {
      const { module, sourceId } = generateSchema.parse(req.body ?? {})

      const query = { _id: sourceId, userId: req.auth.userId }
      let source
      if (module === 'data') source = await UploadHistory.findOne(query)
      else if (module === 'statistical') source = await StatRun.findOne(query)
      else if (module === 'swot') source = await SwotReport.findOne(query)
      else if (module === 'rca') source = await RcaReport.findOne(query)
      else source = await FinancialReport.findOne(query)

      if (!source) return res.status(404).json({ message: 'Source report not found' })

      const ctx = buildContext({ module, source })
      const system =
        'You are an expert business analyst. Respond ONLY as JSON. Do not include markdown.'

      const user = `Create an AI report for Analysis Hub.\n\n` +
        `Module: ${ctx.type}\n` +
        `Title: ${ctx.title}\n` +
        `Input JSON:\n${JSON.stringify(ctx.payload)}\n\n` +
        `Return JSON in this exact shape:\n` +
        `{\n` +
        `  \"executiveSummary\": \"string (5-8 sentences)\",\n` +
        `  \"recommendations\": [\"...\"],\n` +
        `  \"insights\": [\"...\"],\n` +
        `  \"riskAssessment\": [\"...\"]\n` +
        `}\n` +
        `Rules: Keep recommendations actionable. Include numbers if present. Avoid hallucinating data not in input.`

      const { parsed } = await groqChat({
        apiKey: groqApiKey,
        model: groqModel,
        system,
        user,
      })

      const report = normalizeAiReport(parsed)

      const doc = await AiReport.create({
        userId: req.auth.userId,
        module,
        sourceId: source._id,
        report,
        promptMeta: {
          moduleType: ctx.type,
          title: ctx.title,
        },
        model: groqModel,
      })

      return res.status(201).json({ aiReportId: doc._id, report: doc })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeAiRouter }

