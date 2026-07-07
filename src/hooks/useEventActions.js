export default function useEventActions(loadEvents, loadTasks, loadNotes) {
  // Event Handlers
  async function handleEventCreate(event) {
    const newEvent = await window.planner.createEvent(event)
    if (newEvent.type === "Event") {
      await loadEvents()
    } else {
      await loadTasks()
    }
  }

  async function handleEventUpdate(updatedEvent) {
    const result = await window.planner.updateEvent(updatedEvent.eventID, updatedEvent)
    if (result.type === "Event") {
      await loadEvents()
    } else {
      await loadTasks()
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

  async function handleEventDelete(eventID) {
    await window.planner.deleteEvent(eventID)
    await loadEvents()
    await loadTasks()
  }

  async function handleChildrenDelete(eventID, date) {
    const children = await window.planner.getEventsByParentID(eventID)
    const filteredChildren = children.filter((event) => dayjs(event.startDateTime) > dayjs(date))
    for (const event of filteredChildren) {
      await handleEventDelete(event.eventID)
    }
  }

  async function handleTaskComplete(completion, isComplete) {
    if (isComplete === 1) {
      await window.planner.createTaskCompletion(completion)
    } else {
      await window.planner.deleteTaskCompletion(completion)
    }
    await loadTasks()
  }

  async function handleEventException(exception) {
    await window.planner.createEventException(exception)
    await loadEvents()
    await loadTasks()
  }

  async function handleNoteChange(note) {
    if (note.noteID) {
      if (note.content === "") {
        await window.planner.deleteNote(note.noteID)
      } else {
        await window.planner.updateNote(note.noteID, { content: note.content })
      }
    } else {
      const newNote = await window.planner.createNote(note)
    }
    loadNotes()
  }

  return { handleEventCreate, handleEventUpdate, handleSeriesUpdate, handleTaskComplete, handleNoteChange, 
           handleEventDelete, handleChildrenDelete, handleEventException }
}