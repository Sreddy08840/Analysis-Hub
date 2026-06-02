const mongoose = require('mongoose')

const FishboneSchema = new mongoose.Schema(
  {
    People: { type: [String], default: [] },
    Process: { type: [String], default: [] },
    Technology: { type: [String], default: [] },
    Environment: { type: [String], default: [] },
    Materials: { type: [String], default: [] },
    Measurement: { type: [String], default: [] },
  },
  { _id: false },
)

const ActionItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    owner: { type: String, required: false, trim: true, maxlength: 80 },
    dueDate: { type: String, required: false, trim: true, maxlength: 40 },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  },
  { _id: false },
)

const RcaReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    problemStatement: { type: String, required: true, trim: true, maxlength: 2000 },
    fiveWhys: { type: [String], default: [] },
    fishbone: { type: FishboneSchema, required: true },
    rootCauses: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    actionPlan: { type: [ActionItemSchema], default: [] },
  },
  { timestamps: true },
)

module.exports = mongoose.model('RcaReport', RcaReportSchema)

