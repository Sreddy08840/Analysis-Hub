const express = require('express')
const multer = require('multer')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')
const FinancialReport = require('../../models/FinancialReport')
const { parseUpload, buildPreview } = require('../dataAnalysis/dataAnalysis.utils')
const { buildFinancialReport } = require('./financial.utils')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
})

const metaSchema = z.object({
  reportName: z.string().trim().min(1).max(140).optional(),
})

function makeFinancialRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await FinancialReport.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(25)
        .select('_id reportName incomeOriginalName balanceOriginalName createdAt metrics.healthScore')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id', auth, async (req, res, next) => {
    try {
      const doc = await FinancialReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })
      return res.status(200).json({ report: doc })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id/report', auth, async (req, res, next) => {
    try {
      const doc = await FinancialReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })

      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Content-Disposition', `attachment; filename=\"financial-${doc._id}.json\"`)
      return res.status(200).send(JSON.stringify({ report: doc }, null, 2))
    } catch (err) {
      return next(err)
    }
  })

  router.post(
    '/generate',
    auth,
    upload.fields([
      { name: 'income', maxCount: 1 },
      { name: 'balance', maxCount: 1 },
    ]),
    async (req, res, next) => {
      try {
        const meta = metaSchema.parse(req.body ?? {})
        const incomeFile = req.files?.income?.[0]
        const balanceFile = req.files?.balance?.[0]
        if (!incomeFile) return res.status(400).json({ message: 'Income Statement file is required' })
        if (!balanceFile) return res.status(400).json({ message: 'Balance Sheet file is required' })

        const income = parseUpload(incomeFile)
        const balance = parseUpload(balanceFile)

        if (!income.columns.length || income.rows.length === 0) {
          return res.status(400).json({ message: 'Income Statement dataset is empty or unreadable' })
        }
        if (!balance.columns.length || balance.rows.length === 0) {
          return res.status(400).json({ message: 'Balance Sheet dataset is empty or unreadable' })
        }

        const analysis = buildFinancialReport({ income, balance })
        const incomePreview = buildPreview(income.rows, income.columns)
        const balancePreview = buildPreview(balance.rows, balance.columns)

        const doc = await FinancialReport.create({
          userId: req.auth.userId,
          reportName: meta.reportName,
          incomeOriginalName: incomeFile.originalname,
          balanceOriginalName: balanceFile.originalname,
          incomeRowCount: income.rows.length,
          balanceRowCount: balance.rows.length,
          incomeColumns: incomePreview.columns,
          balanceColumns: balancePreview.columns,
          metrics: analysis.metrics,
          charts: analysis.charts,
        })

        return res.status(201).json({
          reportId: doc._id,
          report: doc,
          previews: {
            income: { columns: incomePreview.columns, previewRows: incomePreview.previewRows },
            balance: { columns: balancePreview.columns, previewRows: balancePreview.previewRows },
          },
        })
      } catch (err) {
        return next(err)
      }
    },
  )

  return router
}

module.exports = { makeFinancialRouter }

