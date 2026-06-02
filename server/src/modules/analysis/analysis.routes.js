const express = require('express')

function makeAnalysisRouter() {
  const router = express.Router()

  router.get('/', (req, res) => {
    return res.status(200).json({
      modules: [
        'data-analysis',
        'statistical-analysis',
        'swot-analysis',
        'root-cause-analysis',
        'market-analysis',
        'financial-analysis',
      ],
      status: 'scaffolded',
    })
  })

  router.use((req, res) => {
    return res.status(501).json({ message: 'Analysis modules not implemented yet' })
  })

  return router
}

module.exports = { makeAnalysisRouter }

