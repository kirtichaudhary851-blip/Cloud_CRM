import { useCallback, useEffect, useRef, useState } from 'react'
import { FiPaperclip, FiTrash2, FiUpload, FiFile } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext.jsx'
import { Skeleton } from '../common/Skeleton.jsx'
import { EmptyState } from '../common/EmptyState.jsx'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'
import { showSuccess } from '../../utils/toast.js'
import { formatDate } from '../../utils/formatDate.js'
import { CONTACT_FILE_TYPE_LABEL } from '../../constants/contactFileType.js'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024

// One upload button + its own hidden file input — reused twice below (once
// for Documents, once for Business Cards) since the only difference
// between the two is the `fileType` sent to the backend.
function UploadButton({ label, fileType, onUpload, disabled }) {
  const inputRef = useRef(null)

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FiUpload size={12} />
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) onUpload(file, fileType)
        }}
        className="hidden"
      />
    </>
  )
}

// Part 7: Documents + Business Cards — a growing list per contact (unlike
// the single profile photo — see ContactPhotoUpload.jsx), so this fetches
// its own list from ContactFile.model.js's collection via GET
// /contacts/:id/files.
export function ContactFilesSection({ contactId, onChanged }) {
  const { user } = useAuth()
  const [files, setFiles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)

  const fetchFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await contactService.getContactFiles(contactId)
      setFiles(response.data.files)
    } catch (err) {
      handleApiError(err, 'Could not load files.')
    } finally {
      setIsLoading(false)
    }
  }, [contactId])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  const handleUpload = async (file, fileType) => {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      handleApiError({ message: 'File must be smaller than 10MB.' })
      return
    }

    setIsUploading(true)
    try {
      await contactService.uploadContactFile(contactId, file, fileType)
      showSuccess('File uploaded.')
      await fetchFiles()
      onChanged?.()
    } catch (err) {
      handleApiError(err, 'Could not upload file.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDelete = async (file) => {
    try {
      await contactService.deleteContactFile(contactId, file._id)
      showSuccess('File deleted.')
      await fetchFiles()
    } catch (err) {
      handleApiError(err, 'Could not delete file.')
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
          <FiPaperclip size={14} />
          Files
        </h2>
        <div className="flex items-center gap-2">
          <UploadButton label="Upload Document" fileType="document" onUpload={handleUpload} disabled={isUploading} />
          <UploadButton label="Upload Business Card" fileType="business_card" onUpload={handleUpload} disabled={isUploading} />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, index) => <Skeleton key={index} className="h-12 rounded-xl" />)
        ) : files.length === 0 ? (
          <EmptyState icon={FiFile} title="No files yet" subtitle="Upload a document or business card for this contact." />
        ) : (
          files.map((file) => {
            const canDelete = file.uploadedBy?._id === user?._id || user?.role === 'admin'
            return (
              <div key={file._id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                <a href={file.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 text-sm text-gray-700 hover:text-primary-600">
                  <FiFile size={14} className="shrink-0 text-gray-400" />
                  <span className="truncate">{file.originalName || CONTACT_FILE_TYPE_LABEL[file.fileType]}</span>
                </a>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-gray-400">
                    {CONTACT_FILE_TYPE_LABEL[file.fileType]} · {formatDate(file.createdAt)}
                  </span>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(file)}
                      aria-label="Delete file"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-danger-500/10 hover:text-danger-600"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}
