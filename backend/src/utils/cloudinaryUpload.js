import streamifier from 'streamifier'
import { cloudinary } from '../config/cloudinary.js'

// Cloudinary's SDK wants a readable STREAM, but multer.memoryStorage() gives
// us a Buffer (req.file.buffer). streamifier bridges the two: it wraps the
// buffer in a stream-like object so it can be piped into
// cloudinary.uploader.upload_stream without ever writing a temp file to
// disk. Wrapped in a Promise because upload_stream is callback-based and
// every other async call in this codebase uses async/await.
export const uploadBufferToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream({ folder, resource_type: 'auto' }, (error, result) => {
      if (error) {
        reject(error)
        return
      }
      resolve(result)
    })

    streamifier.createReadStream(buffer).pipe(uploadStream)
  })

// The counterpart to the upload above — called whenever a photo is
// replaced or a file record is deleted, so Cloudinary storage doesn't
// silently accumulate orphaned files with nothing in MongoDB pointing to
// them anymore.
export const deleteFromCloudinary = (publicId) => {
  if (!publicId) return Promise.resolve()
  return cloudinary.uploader.destroy(publicId)
}
