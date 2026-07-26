import { classNames } from '../../utils/classNames.js'
import { TONE_STYLES } from '../../constants/toneStyles.js'

// A small colored pill for any status/state value — Contact status today,
// reusable by Deal stage/Task status badges in later phases. Deliberately
// takes `label` + `tone` (not a raw status string) so it never has to know
// about any specific domain's enum — the caller looks up the right
// label/tone from its own display map (e.g. CONTACT_STATUS_DISPLAY) and
// hands both here.
export function StatusBadge({ label, tone = 'gray' }) {
  return (
    <span className={classNames('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', TONE_STYLES[tone])}>
      {label}
    </span>
  )
}
