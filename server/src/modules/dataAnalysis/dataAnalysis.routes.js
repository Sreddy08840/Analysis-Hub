const express = require('express')
const multer = require('multer')
const { z } = require('zod')
const UploadHistory = require('../../models/UploadHistory')
const { requireAuth } = require('../../middleware/auth')
const { buildPreview, computeNumericStats, parseUpload } = require('./dataAnalysis.utils')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
})

const metaSchema = z.object({
  datasetName: z.string().trim().min(1).max(120).optional(),
})

function makeDataAnalysisRouter({ jwtSecret }) {
  const router = express.Router()
  const auth = requireAuth(jwtSecret)

  router.get('/history', auth, async (req, res, next) => {
    try {
      const items = await UploadHistory.find({ userId: req.auth.userId })
        .sort({ createdAt: -1 })
        .limit(25)
        .select('_id originalName datasetName mimeType sizeBytes rowCount columns createdAt')
      return res.status(200).json({ items })
    } catch (err) {
      return next(err)
    }
  })

  router.post('/upload', auth, upload.single('file'), async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'File is required' })

      const meta = metaSchema.parse(req.body ?? {})
      const { rows, columns } = parseUpload(req.file)

      if (!columns.length) return res.status(400).json({ message: 'Could not detect columns' })
      if (rows.length === 0) return res.status(400).json({ message: 'Dataset is empty' })

      const numericStats = computeNumericStats(rows, columns)
      const preview = buildPreview(rows, columns)

      const doc = await UploadHistory.create({
        userId: req.auth.userId,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype || 'application/octet-stream',
        sizeBytes: req.file.size,
        datasetName: meta.datasetName,
        columns: preview.columns,
        rowCount: rows.length,
        numericStats,
      })

      return res.status(201).json({
        uploadId: doc._id,
        dataset: {
          name: meta.datasetName || req.file.originalname,
          rowCount: rows.length,
          columns: preview.columns,
          previewRows: preview.previewRows,
        },
        numericStats,
      })
    } catch (err) {
      return next(err)
    }
  })

  return router
}

module.exports = { makeDataAnalysisRouter }

