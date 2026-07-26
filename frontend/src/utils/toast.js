import toast from 'react-hot-toast'

// Thin wrapper around react-hot-toast. Components call these named
// functions instead of importing `react-hot-toast` directly — if the
// toast library is ever swapped out, only this file changes.
export const showSuccess = (message) => toast.success(message)

export const showError = (message) => toast.error(message)

export const showInfo = (message) => toast(message)

export const showLoadingToast = (message) => toast.loading(message)

export const dismissToast = (toastId) => toast.dismiss(toastId)
