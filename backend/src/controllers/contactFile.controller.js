import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { ApiError } from '../utils/ApiError.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'
import { getContactFiles, uploadContactFile, deleteContactFile } from '../services/contactFile.service.js'

export const listContactFilesHandler = asyncHandler(async (req, res) => {
  const files = await getContactFiles({ user: req.user, contactId: req.params.contactId })
  new ApiResponse(HTTP_STATUS.OK, { files }, 'Files fetched successfully.').send(res)
})

export const createContactFileHandler = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No file was provided.')
  }
  const file = await uploadContactFile({
    user: req.user,
    contactId: req.params.contactId,
    file: req.file,
    fileType: req.body.fileType,
  })
  new ApiResponse(HTTP_STATUS.CREATED, { file }, 'File uploaded successfully.').send(res)
})

export const deleteContactFileHandler = asyncHandler(async (req, res) => {
  await deleteContactFile({ user: req.user, contactId: req.params.contactId, fileId: req.params.fileId })
  new ApiResponse(HTTP_STATUS.OK, null, 'File deleted successfully.').send(res)
})
