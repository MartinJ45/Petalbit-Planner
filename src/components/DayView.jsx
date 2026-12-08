import useTheme from "../assets"
import EventForm from "./EventForm.jsx"
import TaskList from "./TaskList.jsx"
import DayColumn from "./DayColumn.jsx"
import Scrollbar from "./Scrollbar.jsx"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import { useEffect, useRef, useState } from "react"

dayjs.extend(utc)

export default function DayView({ date, actions, assets, events, tasks, note, onViewChange, onDateChange, currentItem, onItemExpand }) {
  const [name, setName] = useState(localStorage.getItem("name") ?? "")
  const [noteDesc, setNoteDesc] = useState(note?.content ?? "")
  useEffect(() => {
    setNoteDesc(note?.content ?? "")
  }, [date])
  
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date())
    }, 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  let allDayEvents
  if (events) {
    allDayEvents = events.filter((event) => event.allDay === 1)
  } else {
    allDayEvents = []
  }

  const allDayEventsHeight = 16 + (10 * Math.min(allDayEvents.length, 3))
  const allDayEventsRef = useRef(null)
  const [allDayEventsThumbY, setAllDayEventsThumbY] = useState(0)
  const [needAllDayEventsScroll, setNeedAllDayEventsScroll] = useState(false)

  const scheduleBarTop = 13 + (allDayEvents.length > 0 ? 13 : 0) + (10 * Math.min(allDayEvents.length, 3))
  const scheduleRef = useRef(null)
  const [scheduleThumbY, setScheduleThumbY] = useState(0)

  const taskRef = useRef(null)
  const [taskThumbY, setTaskThumbY] = useState(0)
  const [needTaskScroll, setNeedTaskScroll] = useState(false)

  const noteRef = useRef(null)
  const [noteThumbY, setNoteThumbY] = useState(0)
  const [needNoteScroll, setNeedNoteScroll] = useState(false)

  const maxTaskThumbTravel = 80
  const maxAllDayEventsThumbTravel = 7
  const maxScheduleThumbTravel = 205 - ((allDayEvents.length > 0 ? 13 : 0) + (10 * Math.min(allDayEvents.length, 3)))

  const base = assets.dailyView.header.headerButtons.base
  const cur = assets.dailyView.header.headerButtons.today
  
  useEffect(() => {
    if (scheduleRef.current) {
      scheduleRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])
  useEffect(() => {
    setNeedNoteScroll(noteRef.current.scrollHeight > noteRef.current.clientHeight)
  }, [note?.content])
  useEffect(() => {
    setNeedTaskScroll(taskRef.current.scrollHeight > taskRef.current.clientHeight)
  }, [tasks])
  useEffect(() => {
    if (allDayEvents.length === 0) return
    setNeedAllDayEventsScroll(allDayEventsRef.current.scrollHeight > allDayEventsRef.current.clientHeight)
  }, [allDayEvents])

  function handleScroll(ref, setThumbY, maxThumbTravel) {
    const elem = ref.current
    if (!elem) return
    const maxScroll = elem.scrollHeight - elem.clientHeight

    if (maxScroll <= 0) {
      setThumbY(0)
      return
    }

    const percent = elem.scrollTop / maxScroll
    setThumbY(percent * maxThumbTravel)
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
              <img src={assets.dailyView.header.headerButtons.nextWeek} />
            </div>
          </div>

          <div className="nameLine center">
            <img src={assets.dailyView.header.nameLine} className="center" />
            <div className="name-container">
              <p>Name</p>
              <input type="text" value={name} onChange={(e) => {setName(e.target.value); localStorage.setItem("name", e.target.value)}} />
            </div>
          </div>
          <div className="dateLine center">
            <img src={assets.dailyView.header.dateLine} className="center" />
            <p>Date: {date.format("MM-DD-YYYY")}</p>
          </div>
        </div>
        <div className="dayview-content center">
          <div className="schedule-box">
            <img src={assets.dailyView.schedule.frame} className="schedule-base"/>

            <div className="schedule-container">
              { allDayEvents.length > 0 && (
                <div className="all-day-events-container" style={{height: allDayEventsHeight}}>
                  { allDayEvents.length >= 3 ? <img src={assets.dailyView.schedule.allDayEvents.threeEvents} className="all-day-event-frame"/> 
                    : allDayEvents.length === 2 ? <img src={assets.dailyView.schedule.allDayEvents.twoEvents} className="all-day-event-frame"/>
                    : <img src={assets.dailyView.schedule.allDayEvents.oneEvent} className="all-day-event-frame"/> }
                  <p className="all-day-events-title">All Day Events</p>
                  <div className="all-day-events"
                       onScroll={() => handleScroll(allDayEventsRef, setAllDayEventsThumbY, maxAllDayEventsThumbTravel)} ref={allDayEventsRef}>
                    {allDayEvents.map((event) => (
                      <div className="all-day-event"
                          onClick={() => onItemExpand({type: "Event", obj: event})}>
                        <div className="task-color" style={{backgroundColor: event.color}}/>
                        <p>{event.title}</p>
                      </div>
                    ))}
                  </div>
                  { needAllDayEventsScroll && (
                    <Scrollbar className="all-day-event-scrollbar"
                              ref={allDayEventsRef}
                              thumbY={allDayEventsThumbY}
                              setThumbY={setAllDayEventsThumbY}
                              maxThumbTravel={maxAllDayEventsThumbTravel}
                              barSprite={assets.dailyView.schedule.allDayEvents.scrollbar}
                              thumbSprite={assets.dailyView.schedule.allDayEvents.scrollThumb}
                              />
                  ) }
                </div>  
              ) }

              <div className="schedule" onScroll={() => handleScroll(scheduleRef, setScheduleThumbY, maxScheduleThumbTravel)} ref={scheduleRef}>
                <img src={assets.dailyView.schedule.timeline} className="current-time-line" style={{ top: `${currentTimePosition * 16}px`, transform: "translateY(-2px)" }} />
                <DayColumn date={date} 
                          events={events} 
                          tasks={tasks}
                          actions={actions} 
                          assets={assets}
                          view={"day"} 
                          onViewChange={onViewChange} 
                          onDateChange={onDateChange} 
                          onItemExpand={onItemExpand} />
              </div>
              <Scrollbar className="scrollbar-schedule"
                        style={{top: scheduleBarTop}}
                        ref={scheduleRef}
                        thumbY={scheduleThumbY}
                        setThumbY={setScheduleThumbY}
                        maxThumbTravel={maxScheduleThumbTravel}
                        thumbSprite={assets.dailyView.schedule.scrollThumb}
                        />
            </div>
          </div>
                    
          <div className="dayview-sidebar">
            <div className="daily-view-box">
              <img src={assets.dailyView.todo.base} className="todo-base base"/>
              <div className="daily-view-container"
                   onScroll={() => handleScroll(taskRef, setTaskThumbY, maxTaskThumbTravel)} ref={taskRef}>
                <TaskList date={date} 
                          tasks={tasks} 
                          actions={actions}
                          assets={assets}
                          onItemExpand={onItemExpand} 
                          className="-big"/>
              </div>
              { needTaskScroll && (
                <Scrollbar ref={taskRef}
                           thumbY={taskThumbY}
                           setThumbY={setTaskThumbY}
                           maxThumbTravel={maxTaskThumbTravel}
                           barSprite={assets.dailyView.todo.scrollbar}
                           thumbSprite={assets.dailyView.todo.scrollThumb}
                           />
              ) }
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
                <textarea className="note-item" placeholder="Add Note" value={noteDesc} spellCheck={false}
                          onChange={(e) => {
                            setNoteDesc(e.target.value);
                            actions.handleNoteChange({...note, content : e.target.value, date : dayjs(date).format("YYYY-MM-DD")});
                          }} 
                          onScroll={() => handleScroll(noteRef, setNoteThumbY, maxTaskThumbTravel)} ref={noteRef}
                          />
                { needNoteScroll && (
                  <Scrollbar ref={noteRef}
                             thumbY={noteThumbY}
                             setThumbY={setNoteThumbY}
                             maxThumbTravel={maxTaskThumbTravel}
                             barSprite={assets.dailyView.notes.scrollbar}
                             thumbSprite={assets.dailyView.notes.scrollThumb}
                             />
                ) }
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="page">
        <img src={assets.dailyView.baseArt} className="base-art"/>
        <img src={assets.sansan.temp} className="sansan"/>
      </div>
    </div>
  )
}