import mongoose from 'mongoose'
import { CONTACT_FILE_TYPE } from '../constants/contactFileType.js'

// Documents and business cards are a growing list per contact — same
// one-to-many reasoning as Note.model.js, its own collection rather than
// an embedded array. `publicId` is Cloudinary's own identifier for the
// uploaded asset — it's what lets deleteContactFile() actually remove the
// file from Cloudinary's storage, not just this database record (deleting
// only the Mongo row would leave the real file orphaned in the cloud
// forever, quietly costing storage).
const contactFileSchema = new mongoose.Schema(
  {
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileType: {
      type: String,
      enum: Object.values(CONTACT_FILE_TYPE),
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      trim: true,
      default: '',
    },
    format: {
      type: String,
      trim: true,
      default: '',
    },
    bytes: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

contactFileSchema.index({ contact: 1, createdAt: -1 })

export const ContactFile = mongoose.model('ContactFile', contactFileSchema)
