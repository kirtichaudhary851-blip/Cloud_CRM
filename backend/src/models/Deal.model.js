import mongoose from 'mongoose'
import { DEAL_STAGES, DEFAULT_DEAL_STAGE } from '../constants/dealStages.js'

// Schema-only for Phase 4B — see Company.model.js's header comment for why.
const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Deal title is required'],
      trim: true,
    },
    // The deal's monetary value. Only deals in the `won` stage count
    // toward /dashboard/summary's totalRevenue — see dashboard.service.js.
    value: {
      type: Number,
      required: [true, 'Deal value is required'],
      min: 0,
    },
    stage: {
      type: String,
      enum: Object.values(DEAL_STAGES),
      default: DEFAULT_DEAL_STAGE,
    },
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      default: null,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
)

dealSchema.index({ owner: 1 })
// Speeds up the revenue aggregation's `$match: { stage: 'won' }` stage.
dealSchema.index({ stage: 1 })
// Speeds up analytics.service.js's date-range $match/$group stages
// (Monthly Revenue, Revenue Trend, Top Sales Executives — Phase 4C).
dealSchema.index({ createdAt: 1 })

export const Deal = mongoose.model('Deal', dealSchema)
