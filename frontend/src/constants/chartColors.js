// Chart mark colors — validated (colorblind-safe, contrast-checked)
// palette values, light-mode only since this app has no dark-mode toggle
// yet. Recharts draws SVG directly, so it needs real hex strings (unlike
// the rest of the app's UI chrome, which uses the Tailwind tokens in
// index.css) — but the rule is the same: one place defines them, chart
// components reference them by role instead of hard-coding hex inline.
export const CHART_COLORS = {
  blue: '#2a78d6', // Monthly Revenue, Revenue Trend, Top Sales Executives, New/In Progress states
  aqua: '#1baf7a', // Contacts Growth
  yellow: '#eda100', // Deals by Stage: Qualified
  violet: '#4a3aa7', // Deals by Stage: Proposal
  good: '#0ca30c', // status: Won / Completed
  warning: '#fab219', // status: Pending
  critical: '#d03b3b', // status: Lost
}

// One color per pipeline stage — Won/Lost intentionally borrow the status
// colors (good/critical) rather than another categorical hue, since
// they're terminal outcomes, not just another step in the pipeline.
export const DEAL_STAGE_COLORS = {
  new: CHART_COLORS.blue,
  qualified: CHART_COLORS.yellow,
  proposal: CHART_COLORS.violet,
  won: CHART_COLORS.good,
  lost: CHART_COLORS.critical,
}

export const TASK_STATUS_COLORS = {
  pending: CHART_COLORS.warning,
  in_progress: CHART_COLORS.blue,
  completed: CHART_COLORS.good,
}

// Recessive gray for gridlines/axes — never as loud as the data itself.
export const CHART_CHROME = {
  gridline: '#e1e0d9',
  axisText: '#898781',
}
