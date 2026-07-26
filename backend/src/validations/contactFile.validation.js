import { CONTACT_FILE_TYPE } from '../constants/contactFileType.js'

// multer places non-file form fields (like `fileType`) onto req.body
// exactly like a normal urlencoded/json body — this validates it the same
// way any other validator in this app does.
export const validateContactFileInput = (body = {}) => {
  const errors = []

  if (!Object.values(CONTACT_FILE_TYPE).includes(body.fileType)) {
    errors.push({ field: 'fileType', message: `fileType must be one of: ${Object.values(CONTACT_FILE_TYPE).join(', ')}.` })
  }

  return errors
}
