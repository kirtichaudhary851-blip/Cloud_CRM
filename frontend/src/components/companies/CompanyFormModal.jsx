import { Modal } from '../common/Modal.jsx'
import { CompanyForm } from './CompanyForm.jsx'

// Wraps Modal + CompanyForm — same pairing as ContactFormModal.jsx. `mode`
// ('add' | 'edit') only changes the title/submit label, the fields are
// identical either way (item 4: "same design as Add Company Modal").
export function CompanyFormModal({ isOpen, mode, company, isSubmitting, onClose, onSubmit }) {
  const isEdit = mode === 'edit'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Company' : 'Add Company'}>
      <CompanyForm
        // `key` forces CompanyForm to remount (fresh internal state) whenever
        // the target changes — Add -> Edit, or Edit company A -> Edit
        // company B. Without this, useState(initialValues) would only read
        // its argument on the FIRST mount and silently keep showing stale
        // data afterwards. See ContactFormModal.jsx for the same gotcha.
        key={company?.id ?? 'add'}
        initialValues={company}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={onClose}
        submitLabel={isEdit ? 'Save Changes' : 'Add Company'}
      />
    </Modal>
  )
}
