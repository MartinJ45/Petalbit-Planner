import { useState } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import dayjs from "dayjs"

export default function App() {
  const [view, setView] = useState("day")
  const [selectedDate, setSelectedDate] = useState(dayjs())
  const startOfWeek = selectedDate.startOf("week")

  return (
    <div className="container">
      {view === "day" && <DayView date={selectedDate} onViewChange={setView} onDateChange={setSelectedDate} />}
      {view === "week" && <WeekView startOfWeek={startOfWeek} onViewChange={setView} onDateChange={setSelectedDate}  />}
    </div>
  )
}