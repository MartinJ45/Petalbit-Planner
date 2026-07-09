import { useState } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import EventForm from "./components/EventForm.jsx"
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

  const { weekEvents, loadEvents, loadWeekEvents, 
          weekTasks, loadTasks, loadWeekTasks, 
          weekNotes, loadNote } = useEvents(startOfWeek)
  
  const actions = useEventActions(loadEvents, loadWeekEvents, loadTasks, loadWeekTasks, loadNote)

  const position = view === "day" ? "right" : (expandedItem.obj && dayjs(expandedItem.obj.startDateTime).day() < 4 ? "right" : "left")

  if (!localStorage.getItem("selectedCalendarID")) {
    localStorage.setItem("selectedCalendarID", "1")
  }

  return (
    <div className="container">
      <div className="draggable-area">

      </div>
      {view === "day" && <DayView date={selectedDate} 
                                  actions={actions}
                                  events={weekEvents[selectedDate.format("YYYY-MM-DD")]}
                                  tasks={weekTasks[selectedDate.format("YYYY-MM-DD")]}
                                  note={weekNotes[selectedDate.format("YYYY-MM-DD")]}
                                  onViewChange={setView} 
                                  onDateChange={setSelectedDate} 
                                  currentItem={expandedItem} 
                                  onItemExpand={setExpandedItem} />}
      {view === "week" && <WeekView startOfWeek={startOfWeek} 
                                    actions={actions}
                                    weekEvents={weekEvents}
                                    weekTasks={weekTasks}
                                    onViewChange={setView} 
                                    onDateChange={setSelectedDate}
                                    onItemExpand={setExpandedItem}  />}
      { (expandedItem.type === "Event" || expandedItem.type === "Task") && 
                          <div className={`task-form task-form-${position}`}>
                            <EventForm currentItem={expandedItem.type}
                                     onEventCreate={actions.handleEventCreate} 
                                     onEventUpdate={actions.handleEventUpdate}
                                     onEventSeriesUpdate={actions.handleSeriesUpdate} 
                                     onEventDelete={actions.handleEventDelete}
                                     onChildrenDelete={actions.handleChildrenDelete}
                                     onEventException={actions.handleEventException}
                                     onClose={() => setExpandedItem({ type: null, obj: null })} 
                                     existingEvent={expandedItem.obj} />
                          </div>
      }
    </div>
  )
}