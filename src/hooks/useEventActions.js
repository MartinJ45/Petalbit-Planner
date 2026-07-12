import dayjs from "dayjs"

export default function useEventActions(loadEvents, loadWeekEvents, loadTasks, loadWeekTasks, loadNotes) {
  async function reloadWeekEvents(date) {
    await loadWeekEvents(dayjs(date).startOf("week"), false, true)
    await loadWeekEvents(dayjs(date).startOf("week").add(1, "week"))
    await loadWeekEvents(dayjs(date).startOf("week").subtract(1, "week"))
  }
  async function reloadWeekTasks(date) {
    await loadWeekTasks(dayjs(date).startOf("week"), false, true)
    await loadWeekTasks(dayjs(date).startOf("week").add(1, "week"))
    await loadWeekTasks(dayjs(date).startOf("week").add(2, "week"))
    await loadWeekTasks(dayjs(date).startOf("week").subtract(1, "week"))
  }

  // Event Handlers
  async function handleEventCreate(event) {
    const newEvent = await window.planner.createEvent(event)
    const date = dayjs(event.startDateTime).format("YYYY-MM-DD")

    if (event.type === "Event") {
      if (!!event.recurrenceRule && !event.parentEventID) {
        await reloadWeekEvents(date)
      } else {
        await loadEvents(date)
      }
    } else {
      if (!!event.recurrenceRule && !event.parentEventID) {
        await reloadWeekTasks(date)
      } else {
        await loadTasks(date)
      }
    }
  }

  async function handleEventUpdate(updatedEvent) {
    const result = await window.planner.updateEvent(updatedEvent.eventID, updatedEvent)
    const date = dayjs(updatedEvent.startDateTime).format("YYYY-MM-DD")

    if (updatedEvent.type === "Event") {
      if (!!updatedEvent.recurrenceRule && !updatedEvent.parentEventID) {
        await reloadWeekEvents(date)
      } else {
        await loadEvents(date)
      }
    } else {
      if (!!updatedEvent.recurrenceRule && !updatedEvent.parentEventID) {
        await reloadWeekTasks(date)
      } else {
        await loadTasks(date)
      }
    }
  }

  async function handleSeriesUpdate(updatedEvent) {
    const parent = await window.planner.getEventByID(updatedEvent.eventID)
    const children = await window.planner.getEventsByParentID(updatedEvent.eventID)

    for (const event of [parent, ...children]) {
      const newStartTime = dayjs(event.startDateTime).hour(dayjs(updatedEvent.startDateTime).hour()).minute(dayjs(updatedEvent.startDateTime).minute()).second(0).millisecond(0).toISOString()
      const newEndTime = dayjs(event.endDateTime).hour(dayjs(updatedEvent.endDateTime).hour()).minute(dayjs(updatedEvent.endDateTime).minute()).second(0).millisecond(0).toISOString()
      event.startDateTime = newStartTime
      event.endDateTime = newEndTime

      await handleEventUpdate({...updatedEvent, eventID : event.eventID, parentEventID : event.parentEventID,
                                startDateTime : newStartTime, endDateTime : newEndTime, 
                                originalStartDateTime : event.originalStartDateTime})
    }
  }

  async function handleEventDelete(event) {
    await window.planner.deleteEvent(event)
    const date = dayjs(event.startDateTime).format("YYYY-MM-DD")
    if (event.type === "Event") {
      if (!!event.recurrenceRule && !event.parentEventID) {
        await reloadWeekEvents(date)
      } else {
        await loadEvents(date)
      }
    } else {
      if (!!event.recurrenceRule && !event.parentEventID) {
        await reloadWeekTasks(date)
      } else {
        await loadTasks(date)
      }
    }
  }

  async function handleChildrenDelete(eventID, date) {
    const children = await window.planner.getEventsByParentID(eventID)
    const filteredChildren = children.filter((event) => dayjs(event.startDateTime) > dayjs(date))
    for (const event of filteredChildren) {
      await handleEventDelete(event)
    }
  }

  async function handleTaskChange(task, date) {
    if (!!task.recurrenceRule && !task.parentEventID) {
      await handleTaskComplete({ eventID : task.eventID, completedDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString() }, task.isComplete === 1 ? 0 : 1)
    } else {
      await handleEventUpdate({ ...task, isComplete: task.isComplete === 1 ? 0 : 1 })
    }
  }

  async function handleTaskComplete(completion, isComplete) {
    const date = dayjs(completion.completedDateTime).format("YYYY-MM-DD")
    if (isComplete === 1) {
      await window.planner.createTaskCompletion(completion)
    } else {
      await window.planner.deleteTaskCompletion(completion)
    }
    await loadTasks(date)
  }

  async function handleEventException(exception) {
    const date = dayjs(exception.originalStartDateTime).format("YYYY-MM-DD")
    await window.planner.createEventException(exception)
    await loadEvents(date)
    await loadTasks(date)
  }

  async function handleNoteChange(note) {
    const date = dayjs(note.date).format("YYYY-MM-DD")
    if (note.noteID) {
      if (note.content === "") {
        await window.planner.deleteNote(note.noteID)
      } else {
        await window.planner.updateNote(note.noteID, { content: note.content })
      }
    } else {
      const newNote = await window.planner.createNote(note)
    }
    loadNotes(date)
  }

  return { handleEventCreate, handleEventUpdate, handleSeriesUpdate, handleTaskChange, handleNoteChange, 
           handleEventDelete, handleChildrenDelete, handleEventException }
}