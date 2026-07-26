import { useRef, useState } from 'react'
import { FiCamera } from 'react-icons/fi'
import { Avatar } from '../common/Avatar.jsx'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { showSuccess } from '../../utils/toast.js'

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024

// Part 7's "Contact Photo" — a single, replaceable image shown as the
// profile header's avatar. Clicking the camera badge opens the native
// file picker (a hidden <input type="file"> triggered via a ref, the
// standard way to build a custom-looking upload button instead of the
// browser's default-styled one); the file is sent straight to Cloudinary
// via contact.service.js's updateContactPhoto, no separate "save" step.
export function ContactPhotoUpload({ contact, onUploaded }) {
  const inputRef = useRef(null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be re-selected later if needed
    if (!file) return

    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      handleApiError({ message: 'Photo must be smaller than 5MB.' })
      return
    }

    setIsUploading(true)
    try {
      await contactService.uploadContactPhoto(contact._id, file)
      showSuccess('Photo updated.')
      onUploaded?.()
    } catch (err) {
      handleApiError(err, 'Could not upload photo.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="relative">
      {contact.photoUrl ? (
        <img src={contact.photoUrl} alt={contact.fullName} className="h-16 w-16 rounded-full object-cover" />
      ) : (
        <Avatar name={contact.fullName} size="lg" />
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        aria-label="Change photo"
        className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary-600 text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
      >
        <FiCamera size={11} />
      </button>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileSelected} className="hidden" />
    </div>
  )
}
