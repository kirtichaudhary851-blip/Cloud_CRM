import mongoose from 'mongoose'
import { env } from './env.js'

export const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not defined in the environment variables')
  }

  await mongoose.connect(env.mongoUri)
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
}
