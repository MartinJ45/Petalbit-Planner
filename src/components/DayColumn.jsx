import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function DayColumn({ date, events, onViewChange, onDateChange, onItemExpand=null }) {
  const timeBlocks = Object.fromEntries(Array.from({ length: 48 }, (_, i) => [i, []]))

  if (events) {
    for (const event of events) {
      if (event.allDay === 1) continue

      const startHour = dayjs(event.startDateTime).hour()
      const startMinute = dayjs(event.startDateTime).minute()
      const startBlock = Math.floor((startHour * 2) + (startMinute / 30))

      const endHour = dayjs(event.endDateTime).hour()
      const endMinute = dayjs(event.endDateTime).minute()
      const endBlock = Math.floor((endHour * 2) + (endMinute / 30))

      for (let k = startBlock; k < endBlock; k += 1) {
        if (k == startBlock) {
          timeBlocks[k].push({isFirst : true, ...event})
        } else {
          timeBlocks[k].push(event)
        }
      }
    }
  }

  return (
    <div className="day-column">
      <div className="events">
        {Object.entries(timeBlocks).map(([block, events]) => (
          <div key={block} className="time-block" style={events.length > 0 ? {backgroundColor: events[0].color,} : {}} 
               onClick={() => onItemExpand && 
                              onItemExpand({ type: "Event", obj: events.length > 0 ? 
                                { ...events[0], startDateTime : dayjs(date).hour(dayjs(events[0].startDateTime).hour()).minute(dayjs(events[0].startDateTime).minute()).toISOString()} : 
                                {startDateTime : dayjs(date).hour(Math.floor(block / 2)).minute((block % 2) * 30) }})}>
            {block % 2 === 0 ? `${Math.floor(block / 2) }:00` : ""}
            {events.length > 0 && events[0].title && events[0].isFirst && (
              <div className="event-title">
                <p>{events[0].title}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}