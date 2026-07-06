import DayColumn from "./DayColumn.jsx"
import WinButtonRow from "./WinButtonRow.jsx"
import TaskList from "./TaskList.jsx"
import dayjs from "dayjs"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

export default function WeekView({ startOfWeek, onViewChange, onDateChange }) {
  function handlePrevWeek() {
    const newStartOfWeek = startOfWeek.subtract(1, "week")
    onDateChange(newStartOfWeek)
  }
  function handleNextWeek() {
    const newStartOfWeek = startOfWeek.add(1, "week")
    onDateChange(newStartOfWeek)
  }
  function handleToday() {
    const newStartOfWeek = dayjs().startOf("week")
    onDateChange(newStartOfWeek)
  }

  async function handleTaskUpdate(updatedTask) {
    const result = await window.planner.updateEvent(updatedTask.eventID, updatedTask)
  }

  const days = Array.from({ length: 7 }, (_, i) => {
    return startOfWeek.add(i, "day")
  })
  const [weekTasks, setWeekTasks] = useState({})
  const [weekEvents, setWeekEvents] = useState({})
  const weekAllDayEvents = Object.fromEntries(Object.entries(weekEvents).map(([key, events]) => [key, events.filter((event) => event.allDay === 1)]))

  const [startOfWeekMonth, startOfWeekYear] = startOfWeek.format("MMM YYYY").split(" ")
  const [endOfWeekMonth, endOfWeekYear] = startOfWeek.add(6, "day").format("MMM YYYY").split(" ")

  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  const scrollRef = useRef(null)
  useLayoutEffect(() => {
    const box = scrollRef.current
    if (!box) return
    let settled = false

    const setPos = () => {
      const maxScroll = box.scrollHeight - box.clientHeight
      box.scrollTop = maxScroll * 0.03 * startScrollBlock
    }

    setPos()
    const ro = new ResizeObserver(() => {
      if (!settled) setPos()
    })
    ro.observe(box)

    return () => ro.disconnect()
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

  useEffect(() => {
    async function loadWeekEvents() {
      const eventsByDate = {}
      for (const day of days) {
        const todayEvents = await window.planner.getEventsByDate(day.format("YYYY-MM-DD"))
        const recurringEvents = await window.planner.getRecurringEvents(day.format("YYYY-MM-DD"), "Event")
        eventsByDate[day.format("YYYY-MM-DD")] = filterParentEvents([...todayEvents, ...recurringEvents])
      }
      setWeekEvents(eventsByDate)
    }
    loadWeekEvents()
  }, [days])

  useEffect(() => {
    async function loadWeekTasks() {
      const tasksByDate = {}
      for (const day of days) {
        const todayTasks = await window.planner.getTasksByDate(day.format("YYYY-MM-DD"))
        const recurringTasks = await window.planner.getRecurringEvents(day.format("YYYY-MM-DD"), "Task")
        tasksByDate[day.format("YYYY-MM-DD")] = filterParentEvents([...todayTasks, ...recurringTasks])
      }
      setWeekTasks(tasksByDate)
    }
    loadWeekTasks()
  }, [days])

  async function handleTaskComplete(completion, isComplete) {
    if (isComplete === 1) {
      await window.planner.createTaskCompletion(completion)
    } else {
      await window.planner.deleteTaskCompletion(completion)
    }
  }

  const hasTasks = Object.values(weekTasks).some(
    (arr) => arr && arr.length > 0
  )
  const hasAllDayEvents = Object.values(weekAllDayEvents).some(
    (arr) => arr && arr.length > 0
  )

  return (
    <div className="container">
      <div className="week-content">
        <div className="week-grid">
          <div className="week-header">
            <button className="prev-week-btn" onClick={() => handlePrevWeek()}>&lt;</button>
            <p className="week-title">
              { startOfWeekMonth === endOfWeekMonth ? startOfWeek.format("MMMM YYYY") : 
                startOfWeekYear === endOfWeekYear ? `${startOfWeekMonth} - ${endOfWeekMonth} ${startOfWeekYear}` 
                : `${startOfWeekMonth} ${startOfWeekYear} - ${endOfWeekMonth} ${endOfWeekYear}` }
            </p>
            <button onClick={() => handleToday()}>Today</button>
            <button className="next-week-btn" onClick={() => handleNextWeek()}>&gt;</button>
          </div>

          <div className="day-headers-row">
            {days.map((day) => (
              <div key={day.toString()} onClick={() => { onViewChange("day"); onDateChange(day); }} className="day-header">
                <p>{day.format("ddd D")}</p>
              </div>
            ))}
          </div>
          
          <div className={`week-tasks-row ${hasTasks || hasAllDayEvents ? "" : "empty"}`}>
            {days.map((day) => (
              <div key={day.toString()} onClick={() => { onViewChange("day"); onDateChange(day); }} className="day-header">
                {weekAllDayEvents[day.format("YYYY-MM-DD")]?.map((event) => (
                  <div className="all-day-event" style={{backgroundColor: event.color}}>
                    <p>{event.title}</p>
                  </div>
                ))}

                <TaskList date={day} tasks={weekTasks[day.format("YYYY-MM-DD")]} onEventUpdate={handleTaskUpdate} onTaskComplete={handleTaskComplete} />
              </div>
            ))}
          </div>

          <div className="week-events" ref={scrollRef}>
            <div className="current-time-line" style={{ top: `${currentTimePosition * 4}vh` }}></div>
            {days.map((day) => (
              <DayColumn key={day.toString()} date={day} events={weekEvents[day.format("YYYY-MM-DD")]} onViewChange={onViewChange} onDateChange={onDateChange} />
            ))}
          </div>
        </div>

        <div className="week-sidebar">
          <WinButtonRow />
        </div>
      </div>
    </div>
  );
}