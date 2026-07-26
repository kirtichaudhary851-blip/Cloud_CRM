import { Modal } from './Modal.jsx'
import { classNames } from '../../utils/classNames.js'

// Built on Modal — a small "are you sure?" step for destructive actions.
// Not in the original component list, but Delete needs SOME confirmation
// step in a real CRM table (a bare, unconfirmed delete icon is a classic UX
// foot-gun), and this is generic enough to reuse for any future
// delete/deactivate flow, not just Contacts.
//
// Uses plain <button> elements rather than the shared Button component —
// Button bakes `w-full` into its base classes (it was built for full-width
// auth-form submits), which doesn't suit a side-by-side footer pair. Same
// pattern as the raw retry buttons on DashboardPage/ReportsPage.
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', isDanger = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-sm text-gray-600">{message}</p>

      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={classNames(
            'rounded-lg px-4 py-2 text-sm font-medium text-white transition',
            isDanger ? 'bg-danger-500 hover:bg-danger-600' : 'bg-primary-600 hover:bg-primary-700',
          )}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
