import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']
// Documents AND business cards share this list — a business card is
// usually just a photo of the card, but some teams scan it as a PDF.
const DOCUMENT_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

// multer.memoryStorage(): the uploaded file lands in RAM as a Buffer
// (req.file.buffer), never written to this server's disk. That buffer is
// exactly what cloudinaryUpload.js streams straight to Cloudinary — the
// file never needs to touch this server's filesystem at all.
const buildUploader = (allowedMimeTypes, maxSizeBytes) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeBytes },
    fileFilter: (req, file, cb) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}.`))
        return
      }
      cb(null, true)
    },
  })

const photoUploader = buildUploader(PHOTO_MIME_TYPES, MAX_PHOTO_SIZE_BYTES)
const documentUploader = buildUploader(DOCUMENT_MIME_TYPES, MAX_DOCUMENT_SIZE_BYTES)

// multer reports its own errors (file too large, wrong field name, etc.)
// as a MulterError passed to `next()` — but that's not an ApiError, so
// error.middleware.js would show it as a generic 500 with no useful
// message. This wraps any single-file multer middleware so its errors
// come out as a proper, friendly 400 instead.
const wrapSingleUpload = (multerMiddleware, fieldName) => (req, res, next) => {
  multerMiddleware.single(fieldName)(req, res, (err) => {
    if (!err) return next()

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return next(ApiError.badRequest('File is too large.'))
    }
    if (err instanceof ApiError) {
      return next(err)
    }
    return next(ApiError.badRequest(err.message || 'File upload failed.'))
  })
}

export const uploadContactPhoto = wrapSingleUpload(photoUploader, 'photo')
export const uploadContactDocument = wrapSingleUpload(documentUploader, 'file')
