import { v2 as cloudinary } from 'cloudinary'
import { env } from './env.js'

// Configures the Cloudinary SDK ONCE, using the same env.js pattern every
// other config file in this app follows (db.js, env.js itself) — nothing
// else in the app should read process.env.CLOUDINARY_* directly.
cloudinary.config({
  cloud_name: env.cloudinaryCloudName,
  api_key: env.cloudinaryApiKey,
  api_secret: env.cloudinaryApiSecret,
})

export { cloudinary }
