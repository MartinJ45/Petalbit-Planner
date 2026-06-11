import useTheme from "../assets"
import TaskForm from "./TaskForm.jsx"
import EventForm from "./EventForm.jsx"
import TaskList from "./TaskList.jsx"
import DayColumn from "./DayColumn.jsx"
import WinButtonRow from "./WinButtonRow.jsx"
import dayjs from "dayjs"
import { useEffect, useRef, useState } from "react"

export default function DayView({ date, onViewChange, onDateChange, currentItem, onItemExpand }) {
  const {theme, toggleTheme, assets} = useTheme()

  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  const [tasks, setTasks] = useState([])
  const [events, setEvents] = useState([])
  const [notes, setNotes] = useState(null)

  const scrollRef = useRef(null)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])

  useEffect(() => {
    async function loadTasks() {
      const result = await window.planner.getTasksByDate(date.format("YYYY-MM-DD"))
      setTasks(result)
    }
    loadTasks()
  }, [date])

  useEffect(() => {
    async function loadEvents() {
      const result = await window.planner.getEventsByDate(date.format("YYYY-MM-DD"))
      setEvents(result)
    }
    loadEvents()
  }, [date])

  useEffect(() => {
    async function loadNotes() {
      const result = await window.planner.getNotesByDate(date.format("YYYY-MM-DD"))
      setNotes(result)
    }
    loadNotes()
  }, [date])

  // Task Handlers
  async function handleTaskCreate(task) {
    task.taskDate = date.format("YYYY-MM-DD")
    const newTask = await window.planner.createTask(task)
    setTasks((prevTasks) => [...prevTasks, newTask])
  }

  async function handleTaskUpdate(updatedTask) {
    const result = await window.planner.updateTask(updatedTask.taskID, updatedTask)
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.taskID === result.taskID ? result : task))
    )
  }

  async function handleTaskDelete(taskID) {
    await window.planner.deleteTask(taskID)
    setTasks((prevTasks) => prevTasks.filter((task) => task.taskID !== taskID))
  }

  // Event Handlers
  async function handleEventCreate(event) {
    event.eventDate = date.format("YYYY-MM-DD")
    const newEvent = await window.planner.createEvent(event)
    setEvents((prevEvents) => [...prevEvents, newEvent])
  }

  async function handleEventUpdate(updatedEvent) {
    const result = await window.planner.updateEvent(updatedEvent.eventID, updatedEvent)
    setEvents((prevEvents) =>
      prevEvents.map((event) => (event.eventID === result.eventID ? result : event))
    )
  }

  async function handleEventDelete(eventID) {
    await window.planner.deleteEvent(eventID)
    setEvents((prevEvents) => prevEvents.filter((event) => event.eventID !== eventID))
  }

  async function handleNoteChange() {
    if (notes.noteID) {
      if (notes.noteContent === "") {
        await window.planner.deleteNote(notes.noteID)
        setNotes(null)
      } else {
        await window.planner.updateNote(notes.noteID, { noteContent: notes.noteContent })
      }
    } else {
      const newNote = await window.planner.createNote({ noteContent: notes.noteContent, noteDate: date.format("YYYY-MM-DD") })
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
          <div className="schedule" ref={scrollRef}>
            <div className="current-time-line" style={{ top: `${currentTimePosition * 4}vh` }}></div>
            <DayColumn date={date} events={events} onViewChange={onViewChange} onDateChange={onDateChange} onItemExpand={onItemExpand} />
          </div>
          <div className="dayview-sidebar">
            <div className="ToDo">
              {/* <img src={assets.test} className="testing" /> */}
              <div className="ToDo-container">
                <p>To Do</p>
                <TaskList tasks={tasks} onItemExpand={onItemExpand} onTaskUpdate={handleTaskUpdate} className="-big"/>
                <button className="add-task-btn" onClick={() => onItemExpand({ type: "task", obj: null })}>&#43;</button>
              </div>
            </div>
            <div className="Notes">
              <div className="Notes-container">
                <p>Notes</p>
                <div className="note-container">
                  <textarea className="note-item" placeholder="Add Note" value={notes?.noteContent ?? ""} 
                            onChange={(e) => setNotes({...notes, noteContent : e.target.value})} onBlur={handleNoteChange} />
                </div>
                <button className="expand-btn" onClick={() => onItemExpand({ type: "notes", obj: null })}>&gt;</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="page">
        <WinButtonRow />
        { currentItem.type === "task" && <TaskForm onTaskCreate={handleTaskCreate} 
                                                   onTaskUpdate={handleTaskUpdate} 
                                                   onTaskDelete={handleTaskDelete}
                                                   onClose={() => onItemExpand({ type: null, obj: null })} 
                                                   existingTask={currentItem.obj} />
        }
        { currentItem.type === "notes" && (
          <div>
            <p>{currentItem.type}</p>
          </div>
        ) }
        { currentItem.type === "event" && <EventForm onEventCreate={handleEventCreate} 
                                                     onEventUpdate={handleEventUpdate} 
                                                     onEventDelete={handleEventDelete}
                                                     onClose={() => onItemExpand({ type: null, obj: null })} 
                                                     existingEvent={currentItem.obj} />
        }
      </div>
    </div>
  )
}