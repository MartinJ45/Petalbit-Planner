const { ipcMain } = require("electron")
const { getEventsByDate, createEvent, updateEvent, deleteEvent } = require("../src/db/events")
const { getTasksByDate, createTask, updateTask, deleteTask } = require("../src/db/tasks")
const { getNotesByDate, createNote, updateNote, deleteNote } = require("../src/db/notes")

ipcMain.handle("events:getByDate", (_, date) => getEventsByDate(date))
ipcMain.handle("events:create", (_, event) => createEvent(event))
ipcMain.handle("events:update", (_, id, changes) => updateEvent(id, changes))
ipcMain.handle("events:delete", (_, id) => deleteEvent(id))

ipcMain.handle("tasks:getByDate", (_, date) => getTasksByDate(date))
ipcMain.handle("tasks:create", (_, task) => createTask(task))
ipcMain.handle("tasks:update", (_, id, changes) => updateTask(id, changes))
ipcMain.handle("tasks:delete", (_, id) => deleteTask(id))

ipcMain.handle("notes:getByDate", (_, date) => getNotesByDate(date))
ipcMain.handle("notes:create", (_, note) => createNotes(note))
ipcMain.handle("notes:update", (_, id, changes) => updateNote(id, changes))
ipcMain.handle("notes:delete", (_, id) => deleteNote(id))