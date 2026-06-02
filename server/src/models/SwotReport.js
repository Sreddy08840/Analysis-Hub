const mongoose = require('mongoose')

const SwotReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    businessName: { type: String, required: true, trim: true, maxlength: 120 },
    industry: { type: String, required: true, trim: true, maxlength: 120 },
    goals: { type: String, required: true, trim: true, maxlength: 2000 },
    strengths: { type: [String], required: true, default: [] },
    weaknesses: { type: [String], required: true, default: [] },
    opportunities: { type: [String], required: true, default: [] },
    threats: { type: [String], required: true, default: [] },
  },
  { timestamps: true },
)

module.exports = mongoose.model('SwotReport', SwotReportSchema)

