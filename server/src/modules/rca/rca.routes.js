const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../../middleware/auth')
const RcaReport = require('../../models/RcaReport')
const { buildRcaPdf } = require('./rca.pdf')
const {
  generateActionPlan,
  generateRecommendations,
  generateRootCauses,
  normalizeFishbone,
} = require('./rca.utils')

const actionItemSchema = z.object({
  title: z.string().trim().min(2).max(160),
  owner: z.string().trim().max(80).optional(),
  dueDate: z.string().trim().max(40).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
})

const generateSchema = z.object({
  problemStatement: z.string().trim().min(10).max(2000),
  fiveWhys: z.array(z.string().trim().min(1).max(300)).max(12).optional(),
  fishbone: z
    .object({
      People: z.array(z.string().trim().min(1).max(200)).optional(),
      Process: z.array(z.string().trim().min(1).max(200)).optional(),
      Technology: z.array(z.string().trim().min(1).max(200)).optional(),
      Environment: z.array(z.string().trim().min(1).max(200)).optional(),
      Materials: z.array(z.string().trim().min(1).max(200)).optional(),
      Measurement: z.array(z.string().trim().min(1).max(200)).optional(),
    })
    .optional(),
  actionPlan: z.array(actionItemSchema).max(12).optional(),
})

function makeRcaRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await RcaReport.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(25)
        .select('_id problemStatement createdAt')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id', auth, async (req, res, next) => {
    try {
      const doc = await RcaReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })
      return res.status(200).json({ report: doc })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/:id/pdf', auth, async (req, res, next) => {
    try {
      const doc = await RcaReport.findOne({ _id: req.params.id, userId: req.auth.userId })
      if (!doc) return res.status(404).json({ message: 'Report not found' })

      const pdf = buildRcaPdf({ ...doc.toObject(), createdAt: doc.createdAt })
      res.setHeader('Content-Type', 'application/pdf')
      res.setHeader('Content-Disposition', `attachment; filename=\"rca-${doc._id}.pdf\"`)
      pdf.pipe(res)
      pdf.end()
    } catch (err) {
      return next(err)
    }
  })

  router.post('/generate', auth, async (req, res, next) => {
    try {
      const input = generateSchema.parse(req.body ?? {})

      const fishbone = normalizeFishbone(input.fishbone)
      const fiveWhys = (input.fiveWhys || []).map((x) => String(x).trim()).filter(Boolean)

      const rootCauses = generateRootCauses({
        problemStatement: input.problemStatement,
        fiveWhys,
        fishbone,
      })
      const recommendations = generateRecommendations({ rootCauses })
      const actionPlan =
        input.actionPlan && input.actionPlan.length
          ? input.actionPlan
          : generateActionPlan({ rootCauses, problemStatement: input.problemStatement })

      const doc = await RcaReport.create({
        userId: req.auth.userId,
        problemStatement: input.problemStatement,
        fiveWhys,
        fishbone,
        rootCauses,
        recommendations,
        actionPlan,
      })

      return res.status(201).json({ reportId: doc._id, report: doc })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeRcaRouter }

