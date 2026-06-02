const mongoose = require('mongoose')

const AiReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    module: {
      type: String,
      enum: ['data', 'statistical', 'swot', 'rca', 'financial'],
      index: true,
      required: true,
    },
    sourceId: { type: mongoose.Schema.Types.ObjectId, index: true, required: true },
    report: {
      executiveSummary: { type: String, required: true },
      recommendations: { type: [String], default: [] },
      insights: { type: [String], default: [] },
      riskAssessment: { type: [String], default: [] },
    },
    promptMeta: { type: Object, required: true },
    provider: { type: String, default: 'groq' },
    model: { type: String, required: false },
  },
  { timestamps: true },
)

module.exports = mongoose.model('AiReport', AiReportSchema)

