const { ipcMain } = require("electron")
const { getEventByID, getEventsByParentID, getEventsByDate, getTasksByDate, getRecurringEvents, 
        createEvent, updateEvent, deleteEvent } = require("../src/db/events")
const { createTaskCompletion, deleteTaskCompletion } = require("../src/db/taskCompletions")
const { createEventException, deleteEventException } = require("../src/db/eventExceptions")
const { getNoteByDate, createNote, updateNote, deleteNote } = require("../src/db/notes")
const { createCalendar, updateCalendar, deleteCalendar } = require("../src/db/calendars")

ipcMain.handle("events:getByID", (_, eventID) => getEventByID(eventID))
ipcMain.handle("events:getByParentID", (_, parentEventID) => getEventsByParentID(parentEventID))
ipcMain.handle("events:getByDate", (_, date) => getEventsByDate(date))
ipcMain.handle("events:getTasksByDate", (_, date) => getTasksByDate(date))
ipcMain.handle("events:getRecurringEvents", (_, date, type) => getRecurringEvents(date, type))
ipcMain.handle("events:create", (_, event) => createEvent(event))
ipcMain.handle("events:update", (_, id, changes) => updateEvent(id, changes))
ipcMain.handle("events:delete", (_, event) => deleteEvent(event))

ipcMain.handle("taskCompletions:create", (_, completion) => createTaskCompletion(completion))
ipcMain.handle("taskCompletions:delete", (_, completion) => deleteTaskCompletion(completion))

ipcMain.handle("eventExceptions:create", (_, exception) => createEventException(exception))
ipcMain.handle("eventExceptions:delete", (_, id) => deleteEventException(id))

ipcMain.handle("notes:getByDate", (_, date) => getNoteByDate(date))
ipcMain.handle("notes:create", (_, note) => createNote(note))
ipcMain.handle("notes:update", (_, id, changes) => updateNote(id, changes))
ipcMain.handle("notes:delete", (_, id) => deleteNote(id))

ipcMain.handle("calendars:create", (_, calendar) => createCalendar(calendar))
ipcMain.handle("calendars:update", (_, id, changes) => updateCalendar(id, changes))
ipcMain.handle("calendars:delete", (_, id) => deleteCalendar(id))