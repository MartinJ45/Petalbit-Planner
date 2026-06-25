import { useState } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import dayjs from "dayjs"

export default function App() {
  const [view, setView] = useState("day")
  const [selectedDate, setSelectedDate] = useState(dayjs())
  const [expandedItem, setExpandedItem] = useState({
                                            type: null,
                                            obj: null
                                          })
  const startOfWeek = selectedDate.startOf("week")
  if (!localStorage.getItem("selectedCalendarID")) {
    localStorage.setItem("selectedCalendarID", "1")
  }

  return (
    <div className="container">
      <div className="draggable-area">

      </div>
      {view === "day" && <DayView date={selectedDate} onViewChange={setView} onDateChange={setSelectedDate} 
                                  currentItem={expandedItem} onItemExpand={setExpandedItem} />}
      {view === "week" && <WeekView startOfWeek={startOfWeek} onViewChange={setView} onDateChange={setSelectedDate}  />}
    </div>
  )
}