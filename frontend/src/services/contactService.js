import { axiosInstance } from './axiosInstance.js'

// One arrow function per backend endpoint — same convention as
// dashboardService.js/userService.js. RBAC scoping (Admin sees everyone,
// Sales Executive sees only their own) happens entirely on the backend; this
// file just calls the URL and hands back whatever the server decided to
// include.

// `params` carries every Part 1-4 query param (search/status/leadSource/
// owner/company/tags/dateFrom/dateTo/sortBy/sortOrder/page/limit). Axios
// serializes array values (e.g. status: ['lead','active']) as repeated
// query keys automatically — no manual string-building needed here.
export const getContacts = (params) => axiosInstance.get('/contacts', { params })

export const getContactById = (id) => axiosInstance.get(`/contacts/${id}`)

export const createContact = (payload) => axiosInstance.post('/contacts', payload)

export const updateContact = (id, payload) => axiosInstance.put(`/contacts/${id}`, payload)

export const deleteContact = (id) => axiosInstance.delete(`/contacts/${id}`)

// Powers the Contact Form's "Assigned Sales Executive" dropdown.
export const getAssignableUsers = () => axiosInstance.get('/contacts/assignable-users')

// --- Part 6: Tags ------------------------------------------------------

export const addContactTags = (id, tags) => axiosInstance.post(`/contacts/${id}/tags`, { tags })

export const removeContactTag = (id, tag) => axiosInstance.delete(`/contacts/${id}/tags/${encodeURIComponent(tag)}`)

// Powers the tag filter dropdown + the tag editor's autocomplete.
export const getDistinctTags = () => axiosInstance.get('/contacts/tags')

// --- Part 8: Activity Timeline ------------------------------------------

export const getContactActivities = (id, limit) => axiosInstance.get(`/contacts/${id}/activities`, { params: { limit } })

// --- Part 5: Notes -------------------------------------------------------

export const getContactNotes = (contactId) => axiosInstance.get(`/contacts/${contactId}/notes`)

export const addContactNote = (contactId, content) => axiosInstance.post(`/contacts/${contactId}/notes`, { content })

export const updateContactNote = (contactId, noteId, content) =>
  axiosInstance.put(`/contacts/${contactId}/notes/${noteId}`, { content })

export const deleteContactNote = (contactId, noteId) => axiosInstance.delete(`/contacts/${contactId}/notes/${noteId}`)

// --- Part 7: File uploads --------------------------------------------------
// These three send `multipart/form-data` (a file, not JSON), so each
// builds a FormData object instead of a plain object — axios detects a
// FormData body and sets the right Content-Type (with its required
// `boundary=...`) automatically; setting it by hand here would actually
// break the upload.

export const uploadContactPhoto = (contactId, file) => {
  const formData = new FormData()
  formData.append('photo', file)
  return axiosInstance.post(`/contacts/${contactId}/photo`, formData)
}

export const getContactFiles = (contactId) => axiosInstance.get(`/contacts/${contactId}/files`)

export const uploadContactFile = (contactId, file, fileType) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('fileType', fileType)
  return axiosInstance.post(`/contacts/${contactId}/files`, formData)
}

export const deleteContactFile = (contactId, fileId) => axiosInstance.delete(`/contacts/${contactId}/files/${fileId}`)

// --- Part 9: Bulk actions -------------------------------------------------

export const bulkDeleteContacts = (ids) => axiosInstance.post('/contacts/bulk/delete', { ids })

export const bulkAssignOwner = (ids, ownerId) => axiosInstance.post('/contacts/bulk/assign-owner', { ids, ownerId })

export const bulkUpdateStatus = (ids, status) => axiosInstance.post('/contacts/bulk/update-status', { ids, status })

export const bulkAddTags = (ids, tags) => axiosInstance.post('/contacts/bulk/add-tags', { ids, tags })
