const express = require('express')
const multer = require('multer')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')
const StatRun = require('../../models/StatRun')
const { parseUpload } = require('../dataAnalysis/dataAnalysis.utils')
const {
  anova,
  correlationAnalysis,
  linearRegression,
  pickPreview,
  tTest,
} = require('./statistics.utils')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
})

const baseSchema = z.object({
  analysisType: z.enum(['correlation', 'regression', 't_test', 'anova']),
  datasetName: z.string().trim().min(1).max(120).optional(),
})

const correlationSchema = baseSchema.extend({
  analysisType: z.literal('correlation'),
  xColumn: z.string().min(1),
  yColumn: z.string().min(1),
})

const regressionSchema = baseSchema.extend({
  analysisType: z.literal('regression'),
  xColumn: z.string().min(1),
  yColumn: z.string().min(1),
})

const tTestSchema = baseSchema.extend({
  analysisType: z.literal('t_test'),
  valueColumn: z.string().min(1),
  groupColumn: z.string().min(1),
  groupA: z.string().min(1),
  groupB: z.string().min(1),
})

const anovaSchema = baseSchema.extend({
  analysisType: z.literal('anova'),
  valueColumn: z.string().min(1),
  groupColumn: z.string().min(1),
})

const runSchema = z.discriminatedUnion('analysisType', [
  correlationSchema,
  regressionSchema,
  tTestSchema,
  anovaSchema,
])

function makeStatisticsRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await StatRun.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(25)
        .select('_id analysisType datasetName originalName rowCount columns createdAt')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/runs/:id/report', auth, async (req, res, next) => {
    try {
      const run = await StatRun.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!run) return res.status(404).json({ message: 'Run not found' })

      const report = {
        id: String(run._id),
        analysisType: run.analysisType,
        datasetName: run.datasetName,
        originalName: run.originalName,
        rowCount: run.rowCount,
        columns: run.columns,
        params: run.params,
        summary: run.summary,
        createdAt: run.createdAt,
      }

      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Content-Disposition', `attachment; filename=\"stat-report-${run._id}.json\"`)
      return res.status(200).send(JSON.stringify(report, null, 2))
    } catch (err) {
      return next(err)
    }
  })

  router.post('/run', auth, upload.single('file'), async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'File is required' })

      const parsed = runSchema.parse(req.body ?? {})
      const { rows, columns } = parseUpload(req.file)
      if (!columns.length) return res.status(400).json({ message: 'Could not detect columns' })
      if (rows.length === 0) return res.status(400).json({ message: 'Dataset is empty' })

      let result
      if (parsed.analysisType === 'correlation') {
        result = correlationAnalysis(rows, parsed.xColumn, parsed.yColumn)
      } else if (parsed.analysisType === 'regression') {
        result = linearRegression(rows, parsed.xColumn, parsed.yColumn)
      } else if (parsed.analysisType === 't_test') {
        result = tTest(rows, parsed.valueColumn, parsed.groupColumn, parsed.groupA, parsed.groupB)
      } else {
        result = anova(rows, parsed.valueColumn, parsed.groupColumn)
      }

      const preview = pickPreview(rows, columns)
      const doc = await StatRun.create({
        userId: req.auth.userId,
        analysisType: parsed.analysisType,
        datasetName: parsed.datasetName,
        originalName: req.file.originalname,
        rowCount: rows.length,
        columns: preview.columns,
        params: parsed,
        summary: result.summary,
      })

      return res.status(201).json({
        runId: doc._id,
        dataset: {
          name: parsed.datasetName || req.file.originalname,
          rowCount: rows.length,
          columns: preview.columns,
          previewRows: preview.previewRows,
        },
        result,
      })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeStatisticsRouter }

