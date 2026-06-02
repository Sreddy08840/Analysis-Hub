const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')
const SwotReport = require('../../models/SwotReport')
const { generateSwot } = require('./swot.utils')
const { buildSwotPdf } = require('./swot.pdf')

const createSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(120),
  goals: z.string().trim().min(5).max(2000),
})

function makeSwotRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await SwotReport.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(25)
        .select('_id businessName industry createdAt')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id', auth, async (req, res, next) => {
    try {
      const doc = await SwotReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })
      return res.status(200).json({ report: doc })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id/pdf', auth, async (req, res, next) => {
    try {
      const doc = await SwotReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })

      const pdf = buildSwotPdf({ ...doc.toObject(), createdAt: doc.createdAt })
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename=\"swot-${doc._id}.pdf\"`)
      pdf.pipe(res)
      pdf.end()
    } catch (err) {
      return next(err)
    }
  })

  router.post('/generate', auth, async (req, res, next) => {
    try {
      const data = createSchema.parse(req.body ?? {})
      const swot = generateSwot(data)

      const doc = await SwotReport.create({
        userId: req.auth.userId,
        ...data,
        ...swot,
      })

      return res.status(201).json({ reportId: doc._id, report: doc })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeSwotRouter }

