const express = require('express')
const { z } = require('zod')

const User = require('../../models/User')
const UploadHistory = require('../../models/UploadHistory')
const StatRun = require('../../models/StatRun')
const SwotReport = require('../../models/SwotReport')
const RcaReport = require('../../models/RcaReport')
const FinancialReport = require('../../models/FinancialReport')
const AiReport = require('../../models/AiReport')

const { requireUser, requireRole } = require('../../middleware/rbac')

const updateUserSchema = z.object({
  role: z.enum(['user', 'admin']).optional(),
  isActive: z.boolean().optional(),
})

const deleteSchema = z.object({
  module: z.enum(['data', 'statistical', 'swot', 'rca', 'financial', 'ai']),
  id: z.string().min(1),
})

function makeAdminRouter({ jwtSecret }) {
  const router = express.Router()

  router.use(requireUser({ jwtSecret }))
  router.use(requireRole('admin'))

  router.get('/analytics', async (req, res, next) => {
    try {
      const [
        userCount,
        activeUsers,
        uploadCount,
        statRunCount,
        swotCount,
        rcaCount,
        financialCount,
        aiCount,
      ] = await Promise.all([
        User.countDocuments({}),
        User.countDocuments({ isActive: true }),
        UploadHistory.countDocuments({}),
        StatRun.countDocuments({}),
        SwotReport.countDocuments({}),
        RcaReport.countDocuments({}),
        FinancialReport.countDocuments({}),
        AiReport.countDocuments({}),
      ])

      return res.status(200).json({
        users: { total: userCount, active: activeUsers },
        reports: {
          uploads: uploadCount,
          statisticalRuns: statRunCount,
          swot: swotCount,
          rca: rcaCount,
          financial: financialCount,
          ai: aiCount,
        },
      })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/users', async (req, res, next) => {
    try {
      const users = await User.find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .select('_id name email role isActive createdAt')
      return res.status(200).json({ users })
    } catch (err) {
      return next(err)
    }
  })

  router.patch('/users/:id', async (req, res, next) => {
    try {
      const data = updateUserSchema.parse(req.body ?? {})
      const user = await User.findByIdAndUpdate(req.params.id, data, { new: true }).select(
        '_id name email role isActive createdAt',
      )
      if (!user) return res.status(404).json({ message: 'User not found' })
      return res.status(200).json({ user })
    } catch (err) {
      return next(err)
    }
  })

  router.get('/reports', async (req, res, next) => {
    try {
      const [uploads, statistical, swot, rca, financial, ai] = await Promise.all([
        UploadHistory.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId datasetName originalName rowCount createdAt'),
        StatRun.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId analysisType datasetName originalName rowCount createdAt'),
        SwotReport.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId businessName industry createdAt'),
        RcaReport.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId problemStatement createdAt'),
        FinancialReport.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId reportName incomeOriginalName createdAt'),
        AiReport.find({}).sort({ createdAt: -1 }).limit(50).select('_id userId module sourceId model createdAt'),
      ])

      return res.status(200).json({
        uploads,
        statistical,
        swot,
        rca,
        financial,
        ai,
      })
    } catch (err) {
      return next(err)
    }
  })

  router.post('/reports/delete', async (req, res, next) => {
    try {
      const { module, id } = deleteSchema.parse(req.body ?? {})
      const map = {
        data: UploadHistory,
        statistical: StatRun,
        swot: SwotReport,
        rca: RcaReport,
        financial: FinancialReport,
        ai: AiReport,
      }
      const Model = map[module]
      const out = await Model.deleteOne({ _id: id })
      if (out.deletedCount === 0) return res.status(404).json({ message: 'Report not found' })
      return res.status(200).json({ ok: true })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeAdminRouter }

