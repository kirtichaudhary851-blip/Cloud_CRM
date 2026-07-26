// Minimal enum for Phase 4B (Deal model is schema-only right now — no
// CRUD yet). A full Deals module (later phase) will likely expand this
// pipeline, but "won"/"lost" are the two terminal stages the dashboard's
// revenue calculation already depends on, so they're defined now.
export const DEAL_STAGES = {
  NEW: 'new',
  QUALIFIED: 'qualified',
  PROPOSAL: 'proposal',
  WON: 'won',
  LOST: 'lost',
}

export const DEFAULT_DEAL_STAGE = DEAL_STAGES.NEW
