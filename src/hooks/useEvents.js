import { useEffect, useState } from "react"

export default function useEvents(date) {
  const [events, setEvents] = useState([])
  const [tasks, setTasks] = useState([])
  const [note, setNote] = useState(null)

  function filterParentEvents(events) {
    if (!events) return
    const eventMap = new Map()
    events.forEach(event => {
      const key = event.parentEventID ?? event.eventID
      eventMap.set(key, event)
    })
    return Array.from(eventMap.values())
  }

  async function loadEvents() {
    const todayEvents = await window.planner.getEventsByDate(date.format("YYYY-MM-DD"))
    const recurringEvents = await window.planner.getRecurringEvents(date.format("YYYY-MM-DD"), "Event")
    
    let result
    if (recurringEvents) {
      result = filterParentEvents([...todayEvents, ...recurringEvents])
    } else {
      result = filterParentEvents(todayEvents)
    }

    setEvents(result)
  }

  async function loadTasks() {
    const todayTasks = await window.planner.getTasksByDate(date.format("YYYY-MM-DD"))
    const recurringTasks = await window.planner.getRecurringEvents(date.format("YYYY-MM-DD"), "Task")

    let result
    if (recurringTasks) {
      result = filterParentEvents([...todayTasks, ...recurringTasks])
    } else {
      result = filterParentEvents(todayTasks)
    }
    setTasks(result)
  }

  async function loadNote() {
    const result = await window.planner.getNoteByDate(date.format("YYYY-MM-DD"))
    setNote(result)
  }

  useEffect(() => {
    loadEvents()
    loadTasks()
    loadNote()
  }, [date])

  return { events, loadEvents, tasks, loadTasks, note, loadNote }
}