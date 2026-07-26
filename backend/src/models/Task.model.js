import mongoose from 'mongoose'
import { TASK_PRIORITY, DEFAULT_TASK_PRIORITY } from '../constants/taskPriority.js'
import { TASK_STATUS, DEFAULT_TASK_STATUS } from '../constants/taskStatus.js'

// Schema-only for Phase 4B — see Company.model.js's header comment for why.
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: DEFAULT_TASK_PRIORITY,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: DEFAULT_TASK_STATUS,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
)

taskSchema.index({ owner: 1 })
// Speeds up /dashboard/tasks's "not completed, sorted by dueDate" query.
taskSchema.index({ dueDate: 1 })
// Speeds up analytics.service.js's Tasks Status Summary date-range
// aggregation (Phase 4C).
taskSchema.index({ createdAt: 1 })

export const Task = mongoose.model('Task', taskSchema)
