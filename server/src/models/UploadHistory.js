const mongoose = require('mongoose')

const ColumnStatSchema = new mongoose.Schema(
  {
    column: { type: String, required: true },
    count: { type: Number, required: true },
    mean: { type: Number, required: false },
    median: { type: Number, required: false },
    mode: { type: Number, required: false },
    min: { type: Number, required: false },
    max: { type: Number, required: false },
    stdDev: { type: Number, required: false },
  },
  { _id: false },
)

const UploadHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    datasetName: { type: String, required: false },
    columns: { type: [String], required: true },
    rowCount: { type: Number, required: true },
    numericStats: { type: [ColumnStatSchema], default: [] },
  },
  { timestamps: true },
)

module.exports = mongoose.model('UploadHistory', UploadHistorySchema)

