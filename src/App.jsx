import { useState, useEffect } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import EventForm from "./components/EventForm.jsx"
import WinButtonRow from "./components/WinButtonRow.jsx"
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

  const { weekEvents, loadEvents, loadWeekEvents, unloadWeekEvents, 
          weekTasks, loadTasks, loadWeekTasks, unloadWeekTasks, 
          weekNotes, loadNote, loadWeekNotes } = useEvents(startOfWeek)
  
  const actions = useEventActions(loadEvents, loadWeekEvents, loadTasks, loadWeekTasks, loadNote)

  const position = view === "day" ? "right" : (expandedItem.obj && dayjs(expandedItem.obj.startDateTime).day() < 4 ? "right" : "left")

  useEffect(() => {
    unloadWeekEvents(startOfWeek.subtract(2, "week"))
    loadWeekEvents(startOfWeek.subtract(1, "week"), true)
    loadWeekEvents(startOfWeek, true)
    loadWeekEvents(startOfWeek.add(1, "week"), true)
    unloadWeekEvents(startOfWeek.add(2, "week"))

    unloadWeekTasks(startOfWeek.subtract(2, "week"))
    loadWeekTasks(startOfWeek.subtract(1, "week"), true)
    loadWeekTasks(startOfWeek, true)
    loadWeekTasks(startOfWeek.add(1, "week"), true)
    // This second week is loaded into cache so the user doesn't see "Upcoming Tasks" get loaded in real time
    // whenever they switch weeks
    loadWeekTasks(startOfWeek.add(2, "week"), true)
    unloadWeekTasks(startOfWeek.add(3, "week"))

    loadWeekNotes(startOfWeek)
  }, [startOfWeek.format("YYYY-MM-DD")])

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
      <WinButtonRow />
    </div>
  )
}