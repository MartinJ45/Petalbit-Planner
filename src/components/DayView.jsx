import useTheme from "../assets"
import EventForm from "./EventForm.jsx"
import TaskList from "./TaskList.jsx"
import DayColumn from "./DayColumn.jsx"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import { useEffect, useRef, useState } from "react"

dayjs.extend(utc)

export default function DayView({ date, actions, assets, events, tasks, note, onViewChange, onDateChange, currentItem, onItemExpand }) {
  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  const base = assets.dailyView.header.headerButtons.base
  const cur = assets.dailyView.header.headerButtons.today

  let allDayEvents
  if (events) {
    allDayEvents = events.filter((event) => event.allDay === 1)
  } else {
    allDayEvents = []
  }

  const scrollRef = useRef(null)
  const noteRef = useRef(null)
  const scrollbarRef = useRef(null)
  const dragging = useRef(false)
  const [thumbY, setThumbY] = useState(0)
  const maxThumbTravel = 80
  const dragOffset = useRef(0)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])

  useEffect(() => {
    function onMove(e) {
      if (!dragging.current) return
      const bar = scrollbarRef.current
      if (!bar) return
      const rect = bar.getBoundingClientRect()

      let y = e.clientY - rect.top - dragOffset.current
      y = Math.max(0, Math.min(y, maxThumbTravel)) // clamp both ends
      setThumbY(y)

      const note = noteRef.current
      const percent = y / maxThumbTravel
      note.scrollTop = percent * (note.scrollHeight - note.clientHeight)
    }

    function stopDrag() {
      dragging.current = false
    }

    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", stopDrag)

    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", stopDrag)
    }
  }, [])

  function handleScroll() {
    const note = noteRef.current
    const maxScroll = note.scrollHeight - note.clientHeight

    if (maxScroll <= 0) {
      setThumbY(0)
      return
    }

    const percent = note.scrollTop / maxScroll
    setThumbY(percent * maxThumbTravel) // convert percent back to pixels
  }

  function handleTrackClick(e) {
    if (e.target.classList.contains("thumb")) {
      return
    }
    const bar = e.currentTarget
    const rect = bar.getBoundingClientRect()

    let y = e.clientY - rect.top
    y = Math.max(0, Math.min(y, maxThumbTravel))
    setThumbY(y)

    const note = noteRef.current
    note.scrollTop = (y / maxThumbTravel) * (note.scrollHeight - note.clientHeight)
  }

  function startDragging(e) {
    dragging.current = true
    e.preventDefault()
    e.stopPropagation()

    const thumbRect = e.currentTarget.getBoundingClientRect()
    dragOffset.current = e.clientY - thumbRect.top
  }

  return (
    <div className="container">
      <div className="page">
        <div className="dayview-header">
          <img src={assets.dailyView.header.logo} className="logo center" />

          <div className="day-nav-buttons center">
            <div className="day-nav-btn" onClick={() => { onViewChange("week"); onItemExpand({type: null, obj: null}); }}>
              <img src={assets.dailyView.header.headerButtons.weekCalendar} className="day-nav-btn"/>
            </div>
            <div className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").subtract(1, "week")); }}>
              <img src={assets.dailyView.header.headerButtons.prevWeek} />
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 0 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week")); }}/>
              <p>S</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 1 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(1, "day")); }}/>
              <p>M</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 2 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(2, "day")); }}/>
              <p>T</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 3 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(3, "day")); }}/>
              <p>W</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 4 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(4, "day")); }}/>
              <p>T</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 5 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(5, "day")); }}/>
              <p>F</p>
            </div>
            <div className="day-nav-btn">
              <img src={date.day() === 6 ? cur : base}
                 onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(6, "day")); }}/>
              <p>S</p>
            </div>
            <div className="day-nav-btn" onClick={() => { onViewChange("day"); onDateChange(date.startOf("week").add(1, "week")); }}>
              <img src={assets.dailyView.header.headerButtons.prevWeek} />
            </div>
          </div>

          <div className="nameLine center">
            <img src={assets.dailyView.header.nameLine} className="center" />
            <p>Name: Bolita</p>
          </div>
          <div className="dateLine center">
            <img src={assets.dailyView.header.dateLine} className="center" />
            <p>Date: {date.format("MM-DD-YYYY")}</p>
          </div>
        </div>
        <div className="dayview-content center">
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
              <DayColumn date={date} 
                         events={events} 
                         tasks={tasks}
                         actions={actions} 
                         view={"day"} 
                         onViewChange={onViewChange} 
                         onDateChange={onDateChange} 
                         onItemExpand={onItemExpand} />
            </div>
          </div>
          
          <div className="dayview-sidebar">
            <div className="daily-view-box">
              <img src={assets.dailyView.todo.base} className="todo-base base"/>
              <div className="daily-view-container">
                <TaskList date={date} 
                          tasks={tasks} 
                          actions={actions}
                          assets={assets}
                          onItemExpand={onItemExpand} 
                          className="-big"/>
              </div>
              <div className="add-task-btn">
                <img src={assets.dailyView.todo.addTaskBtn}
                      onClick={() => onItemExpand({ 
                                          type: "Task", 
                                          obj: { startDateTime : dayjs(date).hour(23).minute(59) } })}/>
                <p className="center">Add Task</p>
              </div>
            </div>
            <div className="daily-view-box">
              <img src={assets.dailyView.notes.base} className="todo-base base"/>
              <div className="daily-view-container">
                <textarea className="note-item" placeholder="Add Note" value={note?.content ?? ""} spellCheck={false}
                          onChange={(e) => actions.handleNoteChange({...note, content : e.target.value, date : dayjs(date).format("YYYY-MM-DD")})} 
                          onScroll={handleScroll} ref={noteRef}
                          />
                <div className="scrollbar" onMouseDown={handleTrackClick} ref={scrollbarRef}>
                  <img src={assets.dailyView.notes.scrollbar} draggable={false} />
                  <img src={assets.dailyView.notes.scrollThumb} className="thumb" 
                      style={{transform: `translateY(${thumbY}px)`}} draggable={false}
                      onMouseDown={startDragging}/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="page">
      </div>
    </div>
  )
}