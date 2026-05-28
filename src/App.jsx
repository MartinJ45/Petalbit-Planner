import { useState } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import dayjs from "dayjs"

export default function App() {
  const [view, setView] = useState("day")
  const [selectedDate, setSelectedDate] = useState(dayjs())

  return (
    <div className="container">
      {view === "day" && <DayView date={selectedDate} onViewChange={setView} />}
      {view === "week" && <WeekView onViewChange={setView} onDateChange={setSelectedDate} />}
    </div>
  )
}