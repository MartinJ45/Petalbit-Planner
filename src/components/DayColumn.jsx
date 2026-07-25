import { useState } from "react"
import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function DayColumn({ date, events, tasks, actions, assets, view, onViewChange, onDateChange, onTaskChange, onItemExpand=null, className="" }) {
  const timeBlocks = Object.fromEntries(Array.from({ length: 96 }, (_, i) => [i, []]))
  const items = [...(events || []), ...(tasks || [])]
  const [taskDropdown, setTaskDropdown] = useState(false)

  if (items) {
    for (const event of items) {
      if (event.allDay === 1) continue

      const startHour = dayjs(event.startDateTime).hour()
      const startMinute = dayjs(event.startDateTime).minute()
      const startBlock = Math.floor((startHour * 4) + (startMinute / 15))

      const endHour = dayjs(event.endDateTime).hour()
      const endMinute = dayjs(event.endDateTime).minute()
      const endBlock = Math.floor((endHour * 4) + (endMinute / 15))
      
      const limit = startBlock === endBlock ? endBlock + 1 : endBlock
      for (let k = startBlock; k < limit; k += 1) {
        timeBlocks[k].push({isFirst : k == startBlock, event : event})
      }
    }
  }

  return (
    <div className={`day-column${className}`}>
      <div className="events">
        {Object.entries(timeBlocks).map(([block, blockEvents]) => (
          <div className="time-block">
            { view === "day" && (
              <div className="dayview-time">
                { block % 2 === 0 && <img src={assets.dailyView.schedule.timeblock} className="dayview-timeblock"/> }
                <p className="time">{block % 4 === 0 ? `${Math.floor(block / 4) }:00` : ""}</p>
              </div>
            ) }
            { view === "week" && block % 2 === 0 && <img src={assets.weeklyView.timeblock} className="dayview-timeblock"/> }

            <div key={block} className="event-block" style={blockEvents.length > 0 && blockEvents[0].event.type === "Event" ? {backgroundColor: blockEvents[0].event.color,} : {}} 
                 onClick={() => onItemExpand && 
                                onItemExpand({ type: "Event", obj: blockEvents.length > 0 && blockEvents[0].event.type === "Event" ? 
                                  { ...blockEvents[0].event, startDateTime : dayjs(date).hour(dayjs(blockEvents[0].event.startDateTime).hour()).minute(dayjs(blockEvents[0].event.startDateTime).minute()).toISOString()} : 
                                  {startDateTime : dayjs(date).hour(Math.floor(block / 4)).minute(Math.floor((block % 4) / 2) * 30) }})}>
              
              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].isFirst 
                                      && blockEvents[0].event.type === "Event" && (
                <div className="event-title">
                  <p>{blockEvents[0].event.title}</p>
                </div>
              )}
              
              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].isFirst 
                                      && blockEvents[0].event.type === "Task" && (
                <div className="task-dropdown" style={{backgroundColor:blockEvents[0].event.color}}
                     onClick={(e) => {e.stopPropagation(); setTaskDropdown(!taskDropdown)}}>
                  { !taskDropdown && (
                    <p style={{fontSize:8}}>&gt; Task</p>
                  ) }
                  { taskDropdown && (
                    <div className="task-dropdown-hidden">
                      <input type="checkbox" checked={blockEvents[0].event.isComplete === 1} onChange={() => {actions.handleTaskChange(blockEvents[0].event, date)}}
                             onClick={(e) => {e.stopPropagation()}}/>
                      <p>{blockEvents[0].event.title}</p>
                    </div>
                  ) }
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}