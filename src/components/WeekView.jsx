import DayColumn from "./DayColumn.jsx"
import Scrollbar from "./Scrollbar.jsx"
import TaskList from "./TaskList.jsx"
import MonthCalendar from "./MonthCalendar.jsx"
import dayjs from "dayjs"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

export default function WeekView({ startOfWeek, actions, assets, weekEvents, weekTasks, onViewChange, onDateChange, onItemExpand }) {
  function handlePrevWeek() {
    const newStartOfWeek = startOfWeek.subtract(1, "week")
    onDateChange(newStartOfWeek)
  }
  function handleNextWeek() {
    const newStartOfWeek = startOfWeek.add(1, "week")
    onDateChange(newStartOfWeek)
  }
  function handleSetWeek(date) {
    const newStartOfWeek = date.startOf("week")
    onDateChange(newStartOfWeek)
  }

  const timeBlocks = Array.from({ length: 96 }, (_, i) => i)
  const days = Array.from({ length: 7 }, (_, i) => {
    return startOfWeek.add(i, "day")
  })
  const nextWeekDays = Array.from({ length: 7 }, (_, i) => {
    return startOfWeek.add(1, "week").add(i, "day").format("YYYY-MM-DD")
  })

  const [name, setName] = useState(localStorage.getItem("name") ?? "")

  const weekAllDayEvents = Object.fromEntries(Object.entries(weekEvents).map(([key, events]) => [key, events.filter((event) => event.allDay === 1)]))
  const nextWeekTasks = Object.fromEntries(Object.entries(weekTasks).filter(([key, tasks]) => nextWeekDays.includes(key)))

  const [startOfWeekMonth, startOfWeekYear] = startOfWeek.format("MMM YYYY").split(" ")
  const [endOfWeekMonth, endOfWeekYear] = startOfWeek.add(6, "day").format("MMM YYYY").split(" ")
  const [startOfMonth, setStartOfMonth] = useState(startOfWeek.startOf("month"))
  const [openDropdown, setOpenDropdown] = useState(false)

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

  const [scrollThumbY, setScrollThumbY] = useState(0)
  const maxScrollThumbTravel = 205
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

  const hasTasks = Object.values(weekTasks).some(
    (arr) => arr && arr.length > 0
  )
  const hasAllDayEvents = Object.values(weekAllDayEvents).some(
    (arr) => arr && arr.length > 0
  )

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

  const handleWheel = (e) => {
    e.preventDefault();
    // e.currentTarget.scrollTop += e.deltaY * 0.5;
  };

  return (
    <div className="container">
      <div className="weekview-header">
        <img src={assets.dailyView.header.logo} className="week-logo center" />

        <div className="week-header-buttons">
          <div className="week-header-button prev-week-btn">
            <img src={assets.weeklyView.header.prevWeekBtn} onClick={() => handlePrevWeek()} />
            <p>Prev Week</p>
          </div>

          <div className="week-header-button today-btn">
            <img src={assets.weeklyView.header.todayBtn} onClick={() => handleSetWeek(dayjs())} />
            <p>Today</p>
          </div>

          <div className="week-header-button next-week-btn">
            <img src={assets.weeklyView.header.nextWeekBtn} onClick={() => handleNextWeek()} />
            <p>Next Week</p>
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
          <img src={assets.weeklyView.header.monthLine} className="center" style={{marginTop: "-6px", marginLeft: "2px"}} />
          <p>{ startOfWeekMonth === endOfWeekMonth ? startOfWeek.format("MMMM YYYY") : 
            startOfWeekYear === endOfWeekYear ? `${startOfWeekMonth} - ${endOfWeekMonth} ${startOfWeekYear}` 
            : `${startOfWeekMonth} ${startOfWeekYear} - ${endOfWeekMonth} ${endOfWeekYear}` }</p>
        </div>
      </div>
      
      <div className="week-content">
        <div className="week-grid">
          <img src={assets.weeklyView.frame} className="week-frame"/>

          <div className="day-headers-row">
            {days.map((day, index) => (
              <div key={day.toString()} onClick={() => { onViewChange("day"); onDateChange(day); }} 
                    className={`day-header${index === 3 ? " day-header-gap" : ""}`}>
                { day.format("YYYY-MM-DD") === dayjs().format("YYYY-MM-DD") ? <img src={assets.weeklyView.dayHeaderToday} /> : <></>}
                <p>{day.format("ddd D")}</p>
              </div>
            ))}
          </div>
          
          <div className={`week-tasks-row ${hasTasks || hasAllDayEvents ? "" : "empty"}`}>
            {days.map((day, index) => (
              <div key={day.toString()} onClick={() => { onViewChange("day"); onDateChange(day); }} 
                    className={`week-task${index === 3 ? " week-task-gap" : ""}`}>
                { weekAllDayEvents[day.format("YYYY-MM-DD")]?.length + weekTasks[day.format("YYYY-MM-DD")]?.length >= 3 ? 
                  <img className="week-task-base" src={assets.weeklyView.weekHeader3Tasks}/> 
                  : weekAllDayEvents[day.format("YYYY-MM-DD")]?.length + weekTasks[day.format("YYYY-MM-DD")]?.length === 2 ? 
                  <img className="week-task-base" src={assets.weeklyView.weekHeader2Tasks}/> 
                  : weekAllDayEvents[day.format("YYYY-MM-DD")]?.length + weekTasks[day.format("YYYY-MM-DD")]?.length === 1 ? 
                  <img className="week-task-base" src={assets.weeklyView.weekHeader1Task}/> : <></>}           
                
                <div className="week-task-content" 
                     style={{height: 1 + 9 * Math.min(weekAllDayEvents[day.format("YYYY-MM-DD")]?.length + weekTasks[day.format("YYYY-MM-DD")]?.length, 3)}}>
                  {weekAllDayEvents[day.format("YYYY-MM-DD")]?.map((event) => (
                    <div className="week-all-day-event" onClick={(e) => {e.stopPropagation(); onItemExpand({type: "Event", obj: event})}}>
                      <div className="task-color" style={{backgroundColor: event.color}} />
                      <p className="task-title">{event.title}</p>
                    </div>
                  ))}

                  <TaskList date={day} 
                            tasks={weekTasks[day.format("YYYY-MM-DD")]} 
                            actions={actions} 
                            assets={assets}
                            onItemExpand={onItemExpand} />
                </div>
              </div>
            ))}
          </div>
          
          <div className="week-events" 
               onScroll={() => handleScroll(scrollRef, setScrollThumbY, maxScrollThumbTravel)} 
               onWheel={handleWheel}
               ref={scrollRef}>
            <div className="week-time-container">
              {timeBlocks.map((block) => (
                <div className="week-time-block">
                  { block % 2 === 0 && <img src={assets.weeklyView.timeblockSmall} className="weekview-timeblock" /> }
                  <p className="week-time">{block % 4 === 0 ? `${Math.floor(block / 4) }:00` : ""}</p>
                </div>
              ))}
            </div>
            
            {dayjs().startOf("week").format("YYYY-MM-DD") === startOfWeek.format("YYYY-MM-DD") && (
              <img src={assets.weeklyView.timeline} 
                    className="current-time-line" 
                    style={{ top: `${currentTimePosition * 16}px`, 
                              left: `${35 + (dayjs().day() >= 4 ? 43 : 0) + dayjs().day() * 69}px`,
                              transform: "translateY(-2px)" }} />
            )}

            <div className="week-days">
              {days.map((day, index) => (
                <DayColumn className={index === 3 ? "-gap" : ""} 
                          key={day.toString()} 
                          date={day} 
                          events={weekEvents[day.format("YYYY-MM-DD")]} 
                          tasks={weekTasks[day.format("YYYY-MM-DD")]}
                          actions={actions}
                          assets={assets}
                          view={"week"}
                          onViewChange={onViewChange} 
                          onDateChange={onDateChange} 
                          onItemExpand={onItemExpand}/>
              ))}
            </div>
          </div>
          <Scrollbar className="week-scrollbar"
                                ref={scrollRef}
                                thumbY={scrollThumbY}
                                setThumbY={setScrollThumbY}
                                maxThumbTravel={maxScrollThumbTravel}
                                thumbSprite={assets.dailyView.schedule.scrollThumb}
                                />
        </div>

        <div className="week-sidebar">
          <MonthCalendar assets={assets} startOfMonth={startOfMonth} setStartOfMonth={setStartOfMonth} setWeek={handleSetWeek}/>

          <div className="create-dropdown" onClick={() => setOpenDropdown(!openDropdown)}>
            <img src={assets.weeklyView.createButton} />

            { openDropdown && (
              <div className="dropdown-menu">
                <img src={assets.weeklyView.createButtonDropdown} />
                <div className="create-dropdown-item"
                     onClick={() => onItemExpand({type: "Event", obj : {startDateTime : dayjs().startOf("hour").add(1, "hour") }})}>
                  <p>Event</p>
                </div>
                <div className="create-dropdown-item"
                     onClick={() => onItemExpand({type: "Task", obj : {startDateTime : dayjs().startOf("day").add(1, "day").subtract(1, "minute") }})}>
                  <p>Task</p>
                </div>
              </div>
            ) }
          </div>

          <div className="upcoming-tasks">
            <img src={assets.weeklyView.upcomingTasks.base} className="upcoming-tasks-base" />
            <div className="upcoming-tasks-container">
              {Object.entries(nextWeekTasks).map(([day, tasks]) => tasks.map((task) => (
                <div className="upcoming-task-item">
                  <div className="upcoming-task-color" style={{backgroundColor: task.color}}/>
                  <p className="upcoming-task-title">{task.title}</p>
                </div>
              )))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}