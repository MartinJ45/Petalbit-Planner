import { useState } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import useEventActions from "./hooks/useEventActions.js"
import useEvents from "./hooks/useEvents.js"
import dayjs from "dayjs"

export default function App() {
  const [view, setView] = useState("day")
  const [selectedDate, setSelectedDate] = useState(dayjs())
  const [expandedItem, setExpandedItem] = useState({
                                            type: null,
                                            obj: null
                                          })
  const startOfWeek = selectedDate.startOf("week")

  const { events, loadEvents, tasks, loadTasks, note, loadNote } = useEvents(selectedDate)
  const actions = useEventActions(loadEvents, loadTasks, loadNote)

  if (!localStorage.getItem("selectedCalendarID")) {
    localStorage.setItem("selectedCalendarID", "1")
  }

  return (
    <div className="container">
      <div className="draggable-area">

      </div>
      {view === "day" && <DayView date={selectedDate} 
                                  actions={actions}
                                  events={events}
                                  tasks={tasks}
                                  note={note}
                                  onViewChange={setView} 
                                  onDateChange={setSelectedDate} 
                                  currentItem={expandedItem} 
                                  onItemExpand={setExpandedItem} />}
      {view === "week" && <WeekView startOfWeek={startOfWeek} 
                                    onViewChange={setView} 
                                    onDateChange={setSelectedDate}  />}
    </div>
  )
}