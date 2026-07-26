import mongoose from 'mongoose'

// Schema-only for Phase 4B — exists so /dashboard/summary can run a real
// countDocuments() against a real collection. No controller/routes/CRUD
// yet; a later phase adds the actual Companies module on top of this.
const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    industry: {
      type: String,
      trim: true,
      default: '',
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    // Every record belongs to exactly one salesperson. This is what
    // dashboard.service.js's getOwnerFilter scopes a Sales Executive's
    // view down to — see that file for the "only own records" RBAC rule.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
)

companySchema.index({ owner: 1 })

export const Company = mongoose.model('Company', companySchema)
