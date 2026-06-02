const mongoose = require('mongoose')

const FinancialReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    reportName: { type: String, required: false, trim: true, maxlength: 140 },

    incomeOriginalName: { type: String, required: true },
    balanceOriginalName: { type: String, required: true },
    incomeRowCount: { type: Number, required: true },
    balanceRowCount: { type: Number, required: true },
    incomeColumns: { type: [String], required: true },
    balanceColumns: { type: [String], required: true },

    metrics: { type: Object, required: true },
    charts: { type: Object, required: true },
  },
  { timestamps: true },
)

module.exports = mongoose.model('FinancialReport', FinancialReportSchema)

