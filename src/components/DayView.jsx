import useTheme from "../assets"
import EventForm from "./EventForm.jsx"
import TaskList from "./TaskList.jsx"
import DayColumn from "./DayColumn.jsx"
import WinButtonRow from "./WinButtonRow.jsx"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import { useEffect, useRef } from "react"

dayjs.extend(utc)

export default function DayView({ date, actions, events, tasks, note, onViewChange, onDateChange, currentItem, onItemExpand }) {
  const {theme, toggleTheme, assets} = useTheme()

  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  let allDayEvents
  if (events) {
    allDayEvents = events.filter((event) => event.allDay === 1)
  } else {
    allDayEvents = []
  }

  const scrollRef = useRef(null)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])

  return (
    <div className="container">
      <div className="page">
        <div className="dayview-header">
          <button className="day-nav-btn" onClick={() => { onViewChange("week"); onItemExpand({type: null, obj: null}); }}>&lt;</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week")); }}>S</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(1, "day")); }}>M</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(2, "day")); }}>T</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(3, "day")); }}>W</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(4, "day")); }}>T</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(5, "day")); }}>F</button>
          <button className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(6, "day")); }}>S</button>

          <p>Date: {date.format("MM-DD-YYYY")}</p>
        </div>
        <div className="dayview-content">
          <div className="schedule-container">
            { allDayEvents.length > 0 && (
              <div className="all-day-events">
                <p>All Day Events</p>
                {allDayEvents.map((event) => (
                  <div className="all-day-event" style={{backgroundColor: event.color}} 
                       onClick={() => onItemExpand({type: "Event", obj: event})}>
                    <p>{event.title}</p>
                  </div>
                ))}
              </div>  
            ) }
            <div className="schedule" ref={scrollRef}>
              <div className="current-time-line" style={{ top: `${currentTimePosition * 4}vh` }}></div>
              <DayColumn date={date} events={events} onViewChange={onViewChange} onDateChange={onDateChange} 
                         onItemExpand={onItemExpand} />
            </div>
          </div>
          
          <div className="dayview-sidebar">
            <div className="ToDo">
              {/* <img src={assets.test} className="testing" /> */}
              <div className="ToDo-container">
                <p>To Do</p>
                <TaskList date={date} tasks={tasks} onItemExpand={onItemExpand} onEventUpdate={actions.handleEventUpdate} 
                          onTaskComplete={actions.handleTaskComplete} className="-big"/>
                <button className="add-task-btn" 
                        onClick={() => onItemExpand({ 
                                            type: "Task", 
                                            obj: { startDateTime : dayjs(date).hour(23).minute(59) } })}>
                  &#43;
                </button>
              </div>
            </div>
            <div className="Notes">
              <div className="Notes-container">
                <p>Notes</p>
                <div className="note-container">
                  <textarea className="note-item" placeholder="Add Note" value={note?.content ?? ""} 
                            onChange={(e) => actions.handleNoteChange({...note, content : e.target.value, date : dayjs(date).format("YYYY-MM-DD")})} 
                            />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="page">
        <WinButtonRow />
        { (currentItem.type === "Event" || currentItem.type === "Task") && 
                                          <EventForm currentItem={currentItem.type}
                                                     onEventCreate={actions.handleEventCreate} 
                                                     onEventUpdate={actions.handleEventUpdate}
                                                     onEventSeriesUpdate={actions.handleSeriesUpdate} 
                                                     onEventDelete={actions.handleEventDelete}
                                                     onChildrenDelete={actions.handleChildrenDelete}
                                                     onEventException={actions.handleEventException}
                                                     onClose={() => onItemExpand({ type: null, obj: null })} 
                                                     existingEvent={currentItem.obj} />
        }
      </div>
    </div>
  )
}