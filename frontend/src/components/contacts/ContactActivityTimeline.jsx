import { useCallback, useEffect, useState } from 'react'
import { ActivityTimelineItem } from '../common/ActivityTimelineItem.jsx'
import { ACTIVITY_DISPLAY, DEFAULT_ACTIVITY_DISPLAY } from '../../constants/activityDisplay.js'
import * as contactService from '../../services/contactService.js'
import { handleApiError } from '../../utils/handleApiError.js'

// Part 8: a REAL Activity Timeline, replacing Phase 5B's derived
// pseudo-timeline (buildContactTimeline.js, now deleted). Every entry here
// is an actual Activity document written by contact.service.js/
// note.service.js/contactFile.service.js at the moment something happened
// — same rendering pattern as DashboardPage.jsx's global feed (same
// ACTIVITY_DISPLAY map, same ActivityTimelineItem component), just scoped
// to one contact via GET /contacts/:id/activities.
//
// `refreshKey` is a plain changing value (a number ContactDetails.jsx
// bumps after any Notes/Tags/Files mutation) — including it in the
// dependency array is what tells this effect to refetch, since none of
// this component's OWN state changed to trigger a re-render otherwise.
export function ContactActivityTimeline({ contactId, refreshKey }) {
  const [activities, setActivities] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchActivities = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await contactService.getContactActivities(contactId)
      setActivities(response.data.activities)
    } catch (err) {
      handleApiError(err, 'Could not load activity timeline.')
    } finally {
      setIsLoading(false)
    }
  }, [contactId])

  useEffect(() => {
    fetchActivities()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchActivities, refreshKey])

  if (!isLoading && activities.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-400">No activity yet.</p>
  }

  return (
    <div className="mt-4 flex flex-col">
      {(isLoading ? Array.from({ length: 3 }) : activities).map((activity, index, all) => {
        const display = activity ? (ACTIVITY_DISPLAY[activity.type] ?? DEFAULT_ACTIVITY_DISPLAY) : {}

        return (
          <ActivityTimelineItem
            key={activity?._id ?? index}
            isLoading={isLoading}
            isLast={index === all.length - 1}
            icon={display.icon}
            tone={display.tone}
            title={display.title}
            description={activity?.message}
            timestamp={activity?.createdAt}
          />
        )
      })}
    </div>
  )
}
