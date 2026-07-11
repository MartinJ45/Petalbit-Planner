import { useEffect, useState } from "react"
import dayjs from "dayjs"

export default function useEvents(startOfWeek) {
  const [weekEvents, setWeekEvents] = useState({})
  const [weekTasks, setWeekTasks] = useState({})
  const [weekNotes, setWeekNotes] = useState({})

  function filterParentEvents(events) {
    if (!events) return
    const eventMap = new Map()
    events.forEach(event => {
      const key = event.parentEventID ?? event.eventID
      eventMap.set(key, event)
    })
    return Array.from(eventMap.values())
  }

  async function loadEvents(date, skipIfLoaded=false) {
    const formattedDate = dayjs(date).format("YYYY-MM-DD")
    if (skipIfLoaded && formattedDate in weekEvents) return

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

  async function loadTasks(date, skipIfLoaded=false) {
    const formattedDate = dayjs(date).format("YYYY-MM-DD")
    if (skipIfLoaded && formattedDate in weekTasks) return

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

  async function loadWeekEvents(startOfWeek, skipIfLoaded=false, refresh=false) {
    const days = Array.from({ length: 7 }, (_, i) => {
      return startOfWeek.add(i, "day")
    })
    if (refresh) setWeekEvents({})
    for (const day of days) {
      loadEvents(day, skipIfLoaded)
    }
  }

  async function unloadWeekEvents(startOfWeek) {
    const days = Array.from({ length: 7 }, (_, i) => {
      return startOfWeek.add(i, "day")
    })
    
    setWeekEvents(prev => {
      const next = {...prev}
      for (const day of days) {
        delete next[day]
      }
      return next
    })
  }

  async function loadWeekTasks(startOfWeek, skipIfLoaded=false, refresh=false) {
    const days = Array.from({ length: 7 }, (_, i) => {
      return startOfWeek.add(i, "day")
    })
    if (refresh) setWeekTasks({})
    for (const day of days) {
      loadTasks(day, skipIfLoaded)
    }
  }

  async function unloadWeekTasks(startOfWeek) {
    const days = Array.from({ length: 7 }, (_, i) => {
      return startOfWeek.add(i, "day").format("YYYY-MM-DD")
    })

    setWeekTasks(prev => {
      const next = {...prev}
      for (const day of days) {
        delete next[day]
      }
      return next
    })
  }

  async function loadWeekNotes(startOfWeek) {
    const days = Array.from({ length: 7 }, (_, i) => {
      return startOfWeek.add(i, "day")
    })
    for (const day of days) {
      loadNote(day)
    }
  }

  return { weekEvents, loadEvents, loadWeekEvents, unloadWeekEvents, 
           weekTasks, loadTasks, loadWeekTasks, unloadWeekTasks, 
           weekNotes, loadNote, loadWeekNotes }
}