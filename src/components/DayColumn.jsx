import { useState } from "react"
import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function DayColumn({ date, events, tasks, actions, assets, view, onViewChange, onDateChange, onTaskChange, onItemExpand=null, className="" }) {
  const timeBlocks = Object.fromEntries(Array.from({ length: 96 }, (_, i) => [i, []]))
  const items = [...(events || []), ...(tasks || [])]

  const [taskDropdown, setTaskDropdown] = useState([])

  if (items) {
    for (const event of items) {
      if (event.allDay === 1) continue

      const startHour = dayjs(event.startDateTime).hour()
      const startMinute = dayjs(event.startDateTime).minute()
      const startBlock = Math.floor((startHour * 4) + (startMinute / 15))

      const endHour = dayjs(event.endDateTime).hour()
      const endMinute = dayjs(event.endDateTime).minute()
      const endBlock = Math.floor((endHour * 4) + (endMinute / 15))

      const duration = parseInt(dayjs(event.endDateTime).diff(dayjs(event.startDateTime), "minutes"))
      
      const limit = startBlock === endBlock ? endBlock + 1 : endBlock
      for (let k = startBlock; k < limit; k += 1) {
        timeBlocks[k].push({is15: duration <= 15, 
                            isFirst : duration > 15 && k == startBlock, 
                            isLast: duration > 15 && k === limit-1, 
                            event : event})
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

            <div key={block} className="event-block" 
                 onClick={() => onItemExpand && 
                                onItemExpand({ type: "Event", obj: blockEvents.length > 0 && blockEvents[0].event.type === "Event" ? 
                                  { ...blockEvents[0].event, startDateTime : dayjs(date).hour(dayjs(blockEvents[0].event.startDateTime).hour()).minute(dayjs(blockEvents[0].event.startDateTime).minute()).toISOString()} : 
                                  {startDateTime : dayjs(date).hour(Math.floor(block / 4)).minute(Math.floor((block % 4) / 2) * 30) }})}>
              
              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].isFirst 
                                      && blockEvents[0].event.type === "Event" && (
                <div className="event-title-container">
                  <div className={`${view}view-event-top`} style={{backgroundColor: blockEvents[0].event.color}}/>
                  <div className="event-desc">
                    <p className="event-title">{blockEvents[0].event.title}</p>
                    { parseInt(dayjs(blockEvents[0].event.endDateTime).diff(dayjs(blockEvents[0].event.startDateTime), "minutes")) >= 40 && (
                      <p>{dayjs(blockEvents[0].event.startDateTime).format("HH:mm")} - {dayjs(blockEvents[0].event.endDateTime).format("HH:mm")}</p>
                    ) }
                  </div>
                </div>
              )}

              {blockEvents.length > 0 && blockEvents[0].event.title && (!blockEvents[0].isFirst && !blockEvents[0].isLast && !blockEvents[0].is15)
                                      && blockEvents[0].event.type === "Event" && (
                <div className={`${view}view-event-middle`} style={{backgroundColor: blockEvents[0].event.color}}/>
              )}

              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].isLast 
                                      && blockEvents[0].event.type === "Event" && (
                <div className={`${view}view-event-bottom`} style={{backgroundColor: blockEvents[0].event.color}}/>
              )}

              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].is15
                                      && blockEvents[0].event.type === "Event" && (
                <div className="event-title-container">
                  <div className={`${view}view-event-15`} style={{backgroundColor: blockEvents[0].event.color}}/>
                  <div className="event-desc-15">
                    <p className="event-title">{blockEvents[0].event.title}</p>
                  </div>
                </div>
              )}
              
              {blockEvents.length > 0 && blockEvents[0].event.title && blockEvents[0].is15
                                      && blockEvents[0].event.type === "Task" && (
                <div className={`task-container ${dayjs(blockEvents[0].event.startDateTime).format("HH:mm") === "23:59" ? "open-up" : ""}`}>
                  { taskDropdown.includes(blockEvents[0].event.eventID) ? (
                    <div className={`${view}view-task-hidden`} style={{backgroundColor:blockEvents[0].event.color}}
                          onClick={(e) => {e.stopPropagation(); 
                                           setTaskDropdown(prev => prev.includes(blockEvents[0].event.eventID) ? 
                                                           prev.filter((taskID) => taskID !== blockEvents[0].event.eventID) : [...prev, blockEvents[0].event.eventID])}}>
                      <img src={assets.dailyView.schedule.event.taskLabelOpen} className="task-label-open" />
                      <div className="task-hidden-check">
                        <div className="task-circle"
                             onClick={(e) => {e.stopPropagation(); actions.handleTaskChange(blockEvents[0].event, date)}}>
                          <img src={assets.dailyView.schedule.event.taskDropdownCircle} />
                          { blockEvents[0].event.isComplete === 1 && (
                            <div>
                              <div className="task-dropdown-complete" style={{backgroundColor: blockEvents[0].event.color}}/>
                              <div className="task-dropdown-cross-off" />
                            </div>
                          ) }
                        </div>
                        <p className={`event-title ${blockEvents[0].event.isComplete === 1 ? "complete" : ""}`}>
                          {blockEvents[0].event.title}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className={`${view}view-task`} 
                         style={{backgroundColor:blockEvents[0].event.color}}
                        onClick={(e) => {e.stopPropagation(); 
                                         setTaskDropdown(prev => prev.includes(blockEvents[0].event.eventID) ? 
                                                         prev.filter((taskID) => taskID !== blockEvents[0].event.eventID) : [...prev, blockEvents[0].event.eventID])}}>
                      <img src={assets.dailyView.schedule.event.taskLabelClose} className="task-label-close" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}