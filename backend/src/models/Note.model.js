import mongoose from 'mongoose'

// A contact can have MANY notes over time — that's a one-to-many
// relationship, so this is its own collection (like Deal/Task already
// reference Contact) rather than an array embedded on Contact.model.js.
// "Author, Date, Time" per note (Part 5's spec) falls out of `author` +
// the automatic `createdAt` timestamp below — no extra fields needed.
const noteSchema = new mongoose.Schema(
  {
    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: [2000, 'Note cannot exceed 2000 characters'],
    },
  },
  { timestamps: true },
)

// Every read of this collection is "all notes for ONE contact, newest
// first" (see note.service.js) — this index serves that query directly.
noteSchema.index({ contact: 1, createdAt: -1 })

export const Note = mongoose.model('Note', noteSchema)
