import useTheme from "../assets"
import EventForm from "./EventForm.jsx"
import TaskList from "./TaskList.jsx"
import DayColumn from "./DayColumn.jsx"
import WinButtonRow from "./WinButtonRow.jsx"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import { useEffect, useRef, useState } from "react"

dayjs.extend(utc)

export default function DayView({ date, onViewChange, onDateChange, currentItem, onItemExpand }) {
  const {theme, toggleTheme, assets} = useTheme()

  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  const [events, setEvents] = useState([])
  const [tasks, setTasks] = useState([])
  const [notes, setNotes] = useState(null)
  const allDayEvents = events.filter((event) => event.allDay === 1)

  const scrollRef = useRef(null)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])

  function filterParentEvents(events) {
    if (!events) return
    const eventMap = new Map()
    events.forEach(event => {
      const key = event.parentEventID ?? event.eventID
      eventMap.set(key, event)
    })
    return Array.from(eventMap.values())
  }

  async function loadEvents() {
    const todayEvents = await window.planner.getEventsByDate(date.format("YYYY-MM-DD"))
    const recurringEvents = await window.planner.getRecurringEvents(date.format("YYYY-MM-DD"), "Event")
    
    let result
    if (recurringEvents) {
      result = filterParentEvents([...todayEvents, ...recurringEvents])
    } else {
      result = filterParentEvents(todayEvents)
    }
    setEvents(result)
  }

  async function loadTasks() {
    const todayTasks = await window.planner.getTasksByDate(date.format("YYYY-MM-DD"))
    const recurringTasks = await window.planner.getRecurringEvents(date.format("YYYY-MM-DD"), "Task")

    let result
    if (recurringTasks) {
      result = filterParentEvents([...todayTasks, ...recurringTasks])
    } else {
      result = filterParentEvents(todayTasks)
    }
    setTasks(result)
  }

  useEffect(() => {
    loadEvents()
    loadTasks()
  }, [date])

  useEffect(() => {
    async function loadNotes() {
      const result = await window.planner.getNotesByDate(date.format("YYYY-MM-DD"))
      setNotes(result)
    }
    loadNotes()
  }, [date])

  // Event Handlers
  async function handleEventCreate(event) {
    const newEvent = await window.planner.createEvent(event)
    if (newEvent.type === "Event") {
      setEvents((prevEvents) => [...prevEvents, newEvent])
      await loadEvents()
    } else {
      setTasks((prevTasks) => [...prevTasks, newEvent])
      await loadTasks()
    }
  }

  async function handleEventUpdate(updatedEvent) {
    const result = await window.planner.updateEvent(updatedEvent.eventID, updatedEvent)
    if (result.type === "Event") {
      setEvents((prevEvents) =>
        prevEvents.map((event) => (event.eventID === result.eventID ? result : event))
      )
      await loadEvents()
    } else {
      setEvents((prevTasks) =>
        prevTasks.map((task) => (task.eventID === result.eventID ? result : task))
      )
      await loadTasks()
    }
  }

  async function handleSeriesUpdate(updatedEvent) {
    const parent = await window.planner.getEventByID(updatedEvent.eventID)
    const children = await window.planner.getEventsByParentID(updatedEvent.eventID)

    for (const event of [parent, ...children]) {
      const newStartTime = dayjs(event.startDateTime).hour(dayjs(updatedEvent.startDateTime).hour()).minute(dayjs(updatedEvent.startDateTime).minute()).second(0).millisecond(0).toISOString()
      const newEndTime = dayjs(event.endDateTime).hour(dayjs(updatedEvent.endDateTime).hour()).minute(dayjs(updatedEvent.endDateTime).minute()).second(0).millisecond(0).toISOString()
      event.startDateTime = newStartTime
      event.endDateTime = newEndTime

      await handleEventUpdate({...updatedEvent, eventID : event.eventID, parentEventID : event.parentEventID,
                               startDateTime : newStartTime, endDateTime : newEndTime, 
                               originalStartDateTime : event.originalStartDateTime})
    }
  }

  async function handleEventDelete(eventID) {
    await window.planner.deleteEvent(eventID)
    setEvents((prevEvents) => prevEvents.filter((event) => event.eventID !== eventID))
    setTasks((prevTasks) => prevTasks.filter((task) => task.eventID !== eventID))
    await loadEvents()
    await loadTasks()
  }

  async function handleChildrenDelete(eventID, date) {
    const children = await window.planner.getEventsByParentID(eventID)
    const filteredChildren = children.filter((event) => dayjs(event.startDateTime) > dayjs(date))
    for (const event of filteredChildren) {
      await handleEventDelete(event.eventID)
    }
  }

  async function handleTaskComplete(completion, isComplete) {
    if (isComplete === 1) {
      await window.planner.createTaskCompletion(completion)
    } else {
      await window.planner.deleteTaskCompletion(completion)
    }
    await loadTasks()
  }

  async function handleEventException(exception) {
    await window.planner.createEventException(exception)
    await loadEvents()
    await loadTasks()
  }

  async function handleNoteChange() {
    if (notes.noteID) {
      if (notes.content === "") {
        await window.planner.deleteNote(notes.noteID)
        setNotes(null)
      } else {
        await window.planner.updateNote(notes.noteID, { content: notes.content })
      }
    } else {
      const newNote = await window.planner.createNote({ content: notes.content, date: date.format("YYYY-MM-DD") })
      setNotes(newNote)
    }
  }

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
                  <div className="all-day-event" style={{backgroundColor: event.color}} onClick={() => onItemExpand({type: "Event", obj: event})}>
                    <p>{event.title}</p>
                  </div>
                ))}
              </div>  
            ) }
            <div className="schedule" ref={scrollRef}>
              <div className="current-time-line" style={{ top: `${currentTimePosition * 4}vh` }}></div>
              <DayColumn date={date} events={events} onViewChange={onViewChange} onDateChange={onDateChange} onItemExpand={onItemExpand} />
            </div>
          </div>
          
          <div className="dayview-sidebar">
            <div className="ToDo">
              {/* <img src={assets.test} className="testing" /> */}
              <div className="ToDo-container">
                <p>To Do</p>
                <TaskList date={date} tasks={tasks} onItemExpand={onItemExpand} onEventUpdate={handleEventUpdate} onTaskComplete={handleTaskComplete} className="-big"/>
                <button className="add-task-btn" onClick={() => onItemExpand({ type: "Task", obj: { startDateTime : dayjs(date).hour(23).minute(59) } })}>&#43;</button>
              </div>
            </div>
            <div className="Notes">
              <div className="Notes-container">
                <p>Notes</p>
                <div className="note-container">
                  <textarea className="note-item" placeholder="Add Note" value={notes?.content ?? ""} 
                            onChange={(e) => setNotes({...notes, content : e.target.value})} onBlur={handleNoteChange} />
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
                                                     onEventCreate={handleEventCreate} 
                                                     onEventUpdate={handleEventUpdate}
                                                     onEventSeriesUpdate={handleSeriesUpdate} 
                                                     onEventDelete={handleEventDelete}
                                                     onChildrenDelete={handleChildrenDelete}
                                                     onEventException={handleEventException}
                                                     onClose={() => onItemExpand({ type: null, obj: null })} 
                                                     existingEvent={currentItem.obj} />
        }
      </div>
    </div>
  )
}