import { Modal } from '../common/Modal.jsx'
import { ContactForm } from './ContactForm.jsx'

// Wraps Modal + ContactForm. `mode` ('add' | 'edit') only changes the
// title/submit label — the form fields are identical either way (item 4:
// "same layout as Add Contact"). `contact` is undefined for Add, or the
// contact being edited for Edit.
export function ContactFormModal({ isOpen, mode, contact, assignableUsers, isSubmitting, onClose, onSubmit }) {
  const isEdit = mode === 'edit'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Contact' : 'Add Contact'}>
      <ContactForm
        // `key` forces React to remount ContactForm (fresh internal state)
        // whenever the target changes — Add -> Edit, or Edit contact A ->
        // Edit contact B. Without this, ContactForm's `useState(initialValues)`
        // would only read `initialValues` on its FIRST mount and silently
        // keep showing stale data after that — React never re-reads a
        // useState initial argument on a prop change, only on remount. This
        // is a common beginner gotcha with "prefill a form from props."
        key={contact?.id ?? 'add'}
        initialValues={contact}
        assignableUsers={assignableUsers}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={onClose}
        submitLabel={isEdit ? 'Save Changes' : 'Add Contact'}
      />
    </Modal>
  )
}
