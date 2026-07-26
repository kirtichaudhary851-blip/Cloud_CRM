import { useRef, useState } from 'react'
import { FiX, FiTrash2, FiDownload, FiUserCheck, FiFlag, FiTag } from 'react-icons/fi'
import { useClickOutside } from '../../hooks/useClickOutside.js'
import { CONTACT_STATUS, CONTACT_STATUS_DISPLAY } from '../../constants/contactStatus.js'

// A single-click popover: pick one option, it fires immediately and
// closes — same pattern as SortDropdown.jsx. Reused for "Assign Owner"
// and "Update Status" below, which are single-choice actions.
function SingleChoicePopover({ icon: Icon, label, options, onPick }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false))

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
      >
        <Icon size={14} />
        {label}
      </button>

      {isOpen && (
        <div className="absolute left-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 text-left shadow-lg">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onPick(option.value)
                setIsOpen(false)
              }}
              className="flex w-full items-center rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// "Add Tags" is different from the two above: you can add MULTIPLE tags
// in one bulk action, and Part 6 requires being able to CREATE a brand
// new tag on the spot (typing one that doesn't exist yet), not just pick
// from existing ones — so this one needs its own text input + an explicit
// Apply step instead of single-click-and-close.
function AddTagsPopover({ availableTags, onApply }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedTags, setSelectedTags] = useState([])
  const [newTag, setNewTag] = useState('')
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false))

  const toggleTag = (tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]))
  }

  const handleAddNewTag = () => {
    const trimmed = newTag.trim()
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags((prev) => [...prev, trimmed])
    }
    setNewTag('')
  }

  const handleApply = () => {
    if (selectedTags.length === 0) return
    onApply(selectedTags)
    setSelectedTags([])
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
      >
        <FiTag size={14} />
        Add Tags
      </button>

      {isOpen && (
        <div className="absolute left-0 z-20 mt-2 w-64 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-lg">
          <input
            type="text"
            value={newTag}
            onChange={(event) => setNewTag(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleAddNewTag()
              }
            }}
            placeholder="Type a new tag, press Enter..."
            className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm text-gray-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />

          {availableTags.length > 0 && (
            <div className="mt-2 flex max-h-32 flex-col gap-1 overflow-y-auto">
              {availableTags.map((tag) => (
                <label key={tag} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  {tag}
                </label>
              ))}
            </div>
          )}

          {selectedTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {selectedTags.map((tag) => (
                <span key={tag} className="rounded-full bg-primary-50 px-2 py-0.5 text-xs text-primary-700">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleApply}
            disabled={selectedTags.length === 0}
            className="mt-3 w-full rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply {selectedTags.length > 0 ? `(${selectedTags.length})` : ''}
          </button>
        </div>
      )}
    </div>
  )
}

// Part 9: Bulk Actions. Only rendered when at least one contact is
// selected (see ContactsListPage.jsx) — a fixed action bar replacing the
// normal toolbar makes it obvious the app is now in "bulk" mode and which
// actions apply to the selection, rather than a handful of buttons that
// silently become active/inactive.
export function BulkActionsToolbar({
  selectedCount,
  onClear,
  onDelete,
  onExport,
  onAssignOwner,
  onUpdateStatus,
  onAddTags,
  assignableUsers,
  availableTags,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-white">
      <button type="button" onClick={onClear} aria-label="Clear selection" className="flex items-center gap-1.5 text-sm font-medium">
        <FiX size={16} />
        {selectedCount} selected
      </button>

      <div className="ml-auto flex flex-wrap items-center gap-1">
        <SingleChoicePopover
          icon={FiUserCheck}
          label="Assign Owner"
          options={assignableUsers.map((user) => ({ value: user._id, label: user.fullName }))}
          onPick={onAssignOwner}
        />
        <SingleChoicePopover
          icon={FiFlag}
          label="Update Status"
          options={Object.values(CONTACT_STATUS).map((status) => ({ value: status, label: CONTACT_STATUS_DISPLAY[status].label }))}
          onPick={onUpdateStatus}
        />
        <AddTagsPopover availableTags={availableTags} onApply={onAddTags} />

        <button type="button" onClick={onExport} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/10">
          <FiDownload size={14} />
          Export
        </button>

        <button type="button" onClick={onDelete} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-danger-300 transition hover:bg-white/10">
          <FiTrash2 size={14} />
          Delete
        </button>
      </div>
    </div>
  )
}
