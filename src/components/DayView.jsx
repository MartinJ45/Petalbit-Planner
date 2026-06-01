import DayColumn from "./DayColumn.jsx"
import dayjs from "dayjs"
import { useEffect, useRef } from "react"

export default function DayView({ date, onViewChange, onDateChange }) {
  const currentHour = new Date().getHours()
  const currentMinute = new Date().getMinutes()
  const currentTimePosition = currentHour * 2 + currentMinute / 30
  const startScrollBlock = currentTimePosition - 6 >= 0 ? currentTimePosition - 6 : 0

  const scrollRef = useRef(null)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = window.innerHeight * 0.04 * startScrollBlock
    }
  }, [])

  return (
    <div className="container">
      <div className="page">
        {/* <button onClick={() => onViewChange("week")}>Week</button> */}
        <div className="dayview-header">
          <button className="day-nav-btn" onClick={() => onViewChange("week")}>&lt;</button>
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
            <DayColumn date={date} onViewChange={onViewChange} onDateChange={onDateChange} />
          </div>
          <div className="dayview-sidebar">
            <div className="ToDo">
              <p>To Do</p>
            </div>
            <div className="Notes">
              <p>Notes</p>
            </div>
          </div>
        </div>
      </div>
      <div className="page">
        <button className="close-btn" onClick={() => window.planner.closeWindow()}>x</button>
      </div>
    </div>
  )
}