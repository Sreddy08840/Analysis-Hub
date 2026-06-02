const express = require('express')
const { makeAuthRouter } = require('../modules/auth/auth.routes')
const { makeAnalysisRouter } = require('../modules/analysis/analysis.routes')
const { makeDataAnalysisRouter } = require('../modules/dataAnalysis/dataAnalysis.routes')
const { makeStatisticsRouter } = require('../modules/statistics/statistics.routes')
const { makeSwotRouter } = require('../modules/swot/swot.routes')
const { makeRcaRouter } = require('../modules/rca/rca.routes')
const { makeFinancialRouter } = require('../modules/financial/financial.routes')
const { makeAiRouter } = require('../modules/ai/ai.routes')
const { makeExportRouter } = require('../modules/exports/export.routes')
const { makeAdminRouter } = require('../modules/admin/admin.routes')

function makeApiRouter({ jwtSecret, jwtExpiresIn, groqApiKey, groqModel }) {
  const router = express.Router()

  router.get('/health', (req, res) => res.status(200).json({ ok: true }))
  router.use('/auth', makeAuthRouter({ jwtSecret, jwtExpiresIn }))
  router.use('/analysis', makeAnalysisRouter())
  router.use('/data-analysis', makeDataAnalysisRouter({ jwtSecret }))
  router.use('/statistics', makeStatisticsRouter({ jwtSecret }))
  router.use('/swot', makeSwotRouter({ jwtSecret }))
  router.use('/rca', makeRcaRouter({ jwtSecret }))
  router.use('/financial', makeFinancialRouter({ jwtSecret }))
  router.use('/ai', makeAiRouter({ jwtSecret, groqApiKey, groqModel }))
  router.use('/exports', makeExportRouter({ jwtSecret }))
  router.use('/admin', makeAdminRouter({ jwtSecret }))

  return router
}

module.exports = { makeApiRouter }

