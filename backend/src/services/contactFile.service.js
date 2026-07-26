import { ContactFile } from '../models/ContactFile.model.js'
import { Activity } from '../models/Activity.model.js'
import { ApiError } from '../utils/ApiError.js'
import { isValidObjectId } from '../validations/validators.js'
import { ROLES } from '../constants/roles.js'
import { ACTIVITY_TYPES } from '../constants/activityTypes.js'
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryUpload.js'
import { findContactDocOrThrow } from './contact.service.js'

const FILE_TYPE_LABEL = {
  document: 'document',
  business_card: 'business card',
}

export const getContactFiles = async ({ user, contactId }) => {
  await findContactDocOrThrow({ user, contactId })

  return ContactFile.find({ contact: contactId }).sort({ createdAt: -1 }).populate('uploadedBy', 'fullName')
}

export const uploadContactFile = async ({ user, contactId, file, fileType }) => {
  const contact = await findContactDocOrThrow({ user, contactId })

  const uploadResult = await uploadBufferToCloudinary(file.buffer, `crm/contacts/${contact._id}/files`)

  const contactFile = await ContactFile.create({
    contact: contact._id,
    uploadedBy: user._id,
    fileType,
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    originalName: file.originalname,
    format: uploadResult.format,
    bytes: uploadResult.bytes,
  })

  await Activity.create({
    type: ACTIVITY_TYPES.FILE_UPLOADED,
    message: `A ${FILE_TYPE_LABEL[fileType]} was uploaded for ${contact.fullName}.`,
    owner: contact.owner,
    contact: contact._id,
  })

  return contactFile.populate('uploadedBy', 'fullName')
}

// Same "author or Admin" rule as note.service.js's assertCanModifyNote —
// seeing a file (anyone with contact access can) is not the same as being
// allowed to delete one someone else uploaded.
const assertCanDeleteFile = (user, contactFile) => {
  const isUploader = String(contactFile.uploadedBy) === String(user._id)
  if (!isUploader && user.role !== ROLES.ADMIN) {
    throw ApiError.forbidden('You can only delete files you uploaded.')
  }
}

export const deleteContactFile = async ({ user, contactId, fileId }) => {
  if (!isValidObjectId(fileId)) {
    throw ApiError.badRequest('Invalid file id.')
  }

  await findContactDocOrThrow({ user, contactId })

  const contactFile = await ContactFile.findOne({ _id: fileId, contact: contactId })
  if (!contactFile) {
    throw ApiError.notFound('File not found.')
  }

  assertCanDeleteFile(user, contactFile)

  // Delete from Cloudinary FIRST — if this fails, the database record
  // stays and the file is still safely retrievable; if we deleted the
  // Mongo record first and Cloudinary's call then failed, the file would
  // be orphaned in cloud storage with nothing left pointing to it.
  await deleteFromCloudinary(contactFile.publicId)
  await contactFile.deleteOne()
}
