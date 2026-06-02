const mongoose = require('mongoose')

const StatRunSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    analysisType: {
      type: String,
      enum: ['correlation', 'regression', 't_test', 'anova'],
      required: true,
      index: true,
    },
    datasetName: { type: String, required: false },
    originalName: { type: String, required: true },
    rowCount: { type: Number, required: true },
    columns: { type: [String], required: true },
    params: { type: Object, required: true },
    summary: { type: Object, required: true },
  },
  { timestamps: true },
)

module.exports = mongoose.model('StatRun', StatRunSchema)

