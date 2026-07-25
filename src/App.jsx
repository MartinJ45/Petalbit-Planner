import { useState, useEffect } from "react"
import WeekView from "./components/WeekView.jsx"
import DayView from "./components/DayView.jsx"
import EventForm from "./components/EventForm.jsx"
import useEventActions from "./hooks/useEventActions.js"
import useEvents from "./hooks/useEvents.js"
import dayjs from "dayjs"
import useTheme from "./assets.js"
import './index.css'

export default function App() {
  const { theme, toggleTheme, assets } = useTheme()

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
    function updateScale() {
      const scale = Math.min(window.innerWidth / 688, window.innerHeight / 484);
      document.documentElement.style.setProperty('--scale', scale);
    }
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [])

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
    <div className="app">
      <div className="canvas">
        <img src={assets.base} className="main-background center" />
        <div className="draggable-area" />
        {/* {view === "day" && <DayView date={selectedDate} 
                                    actions={actions}
                                    assets={assets}
                                    events={weekEvents[selectedDate.format("YYYY-MM-DD")]}
                                    tasks={weekTasks[selectedDate.format("YYYY-MM-DD")]}
                                    note={weekNotes[selectedDate.format("YYYY-MM-DD")]}
                                    onViewChange={setView} 
                                    onDateChange={setSelectedDate} 
                                    currentItem={expandedItem} 
                                    onItemExpand={setExpandedItem} />} */}
        <div style={{display: view === "day" ? "block" : "none"}}>
          <DayView date={selectedDate} 
                  actions={actions}
                  assets={assets}
                  events={weekEvents[selectedDate.format("YYYY-MM-DD")]}
                  tasks={weekTasks[selectedDate.format("YYYY-MM-DD")]}
                  note={weekNotes[selectedDate.format("YYYY-MM-DD")]}
                  onViewChange={setView} 
                  onDateChange={setSelectedDate} 
                  currentItem={expandedItem} 
                  onItemExpand={setExpandedItem} />
        </div>
        {view === "week" && <WeekView startOfWeek={startOfWeek} 
                                      actions={actions}
                                      assets={assets}
                                      weekEvents={weekEvents}
                                      weekTasks={weekTasks}
                                      onViewChange={setView} 
                                      onDateChange={setSelectedDate}
                                      onItemExpand={setExpandedItem}  />}
        { (expandedItem.type === "Event" || expandedItem.type === "Task") && 
                            <EventForm currentItem={expandedItem.type}
                                      position={position}
                                      formAssets={expandedItem.type === "Event" ? assets.eventDetails : assets.taskDetails}
                                      onEventCreate={actions.handleEventCreate} 
                                      onEventUpdate={actions.handleEventUpdate}
                                      onEventSeriesUpdate={actions.handleSeriesUpdate} 
                                      onEventDelete={actions.handleEventDelete}
                                      onChildrenDelete={actions.handleChildrenDelete}
                                      onEventException={actions.handleEventException}
                                      onClose={() => setExpandedItem({ type: null, obj: null })} 
                                      existingEvent={expandedItem.obj} />
        }
        <div className="win-btn-row center">
          <img src={assets.windowButtons.options} className="win-btn" onClick={() => window.planner.minimizeWindow()}/>
          <img src={assets.windowButtons.fullscreen} className="win-btn" onClick={() => window.planner.minimizeWindow()}/>
          <img src={assets.windowButtons.minimize} className="win-btn" onClick={() => window.planner.minimizeWindow()}/>
          <img src={assets.windowButtons.close} className="win-btn" onClick={() => window.planner.closeWindow()}/>
        </div>
      </div>
    </div>
  )
}