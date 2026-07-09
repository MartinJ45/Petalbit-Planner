import { useEffect, useState } from "react"
import dayjs from "dayjs"

export default function useEvents(startOfWeek) {
  const [weekEvents, setWeekEvents] = useState({})
  const [weekTasks, setWeekTasks] = useState({})
  const [weekNotes, setWeekNotes] = useState({})

  const days = Array.from({ length: 7 }, (_, i) => {
    return startOfWeek.add(i, "day")
  })

  function filterParentEvents(events) {
    if (!events) return
    const eventMap = new Map()
    events.forEach(event => {
      const key = event.parentEventID ?? event.eventID
      eventMap.set(key, event)
    })
    return Array.from(eventMap.values())
  }

  async function loadEvents(date) {
    const formattedDate = dayjs(date).format("YYYY-MM-DD")
    const todayEvents = await window.planner.getEventsByDate(formattedDate)
    const recurringEvents = await window.planner.getRecurringEvents(formattedDate, "Event")
    
    let result
    if (recurringEvents) {
      result = filterParentEvents([...todayEvents, ...recurringEvents])
    } else {
      result = filterParentEvents(todayEvents)
    }
    setWeekEvents(prev => ({...prev, [formattedDate] : result}))
  }

  async function loadTasks(date) {
    const formattedDate = dayjs(date).format("YYYY-MM-DD")
    const todayTasks = await window.planner.getTasksByDate(formattedDate)
    const recurringTasks = await window.planner.getRecurringEvents(formattedDate, "Task")

    let result
    if (recurringTasks) {
      result = filterParentEvents([...todayTasks, ...recurringTasks])
    } else {
      result = filterParentEvents(todayTasks)
    }
    setWeekTasks(prev => ({...prev, [formattedDate] : result}))
  }

  async function loadNote(date) {
    const formattedDate = dayjs(date).format("YYYY-MM-DD")
    const result = await window.planner.getNoteByDate(formattedDate)
    setWeekNotes(prev => ({...prev, [formattedDate] : result}))
  }

  async function loadWeekEvents() {
    for (const day of days) {
      loadEvents(day)
    }
  }

  async function loadWeekTasks() {
    for (const day of days) {
      loadTasks(day)
    }
  }

  async function loadWeekNotes() {
    for (const day of days) {
      loadNote(day)
    }
  }

  useEffect(() => {
    loadWeekEvents()
    loadWeekTasks()
    loadWeekNotes()
  }, [dayjs(startOfWeek).format("YYYY-MM-DD")])

  return { weekEvents, loadEvents, loadWeekEvents, weekTasks, loadTasks, loadWeekTasks, weekNotes, loadNote }
}