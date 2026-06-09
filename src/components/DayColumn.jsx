export default function DayColumn({ date, events, onViewChange, onDateChange, onItemExpand=null }) {
  const timeBlocks = Object.fromEntries(Array.from({ length: 48 }, (_, i) => [i, []]))

  if (events) {
    for (const event of events) {
      const [startHour, startMinute] = event.eventStartTime.split(":").map((num) => parseInt(num))
      const startBlock = Math.floor((startHour * 2) + (startMinute / 30))

      const [endHour, endMinute] = event.eventEndTime.split(":").map((num) => parseInt(num))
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
          <div key={block} className="time-block" style={events.length > 0 ? {backgroundColor: events[0].eventColor,} : {}} onClick={() => onItemExpand && onItemExpand({ type: "event", obj: events.length > 0 ? events[0] : {eventStartTime : `${Math.floor(block / 2)}:${(block % 2) * 3}0`} })}>
            {block % 2 === 0 ? `${Math.floor(block / 2) }:00` : ""}
            {events.length > 0 && events[0].eventTitle && events[0].isFirst && (
              <div className="event-title">
                <p>{events[0].eventTitle}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}