// Account status values — separate from "role" (what a user can do) vs.
// "status" (whether they can log in at all). An Admin can deactivate a
// user without deleting their historical data (owned contacts/deals).
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
}

export const DEFAULT_USER_STATUS = USER_STATUS.ACTIVE
