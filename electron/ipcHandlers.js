const { ipcMain } = require("electron")
const { getEventsByDate, createEvent, updateEvent, deleteEvent } = require("../src/db/events")
const { getTasksByDate, createTask, updateTask, deleteTask } = require("../src/db/tasks")

ipcMain.handle("events:getByDate", (_, date) => getEventsByDate(date))
ipcMain.handle("events:create", (_, event) => createEvent(event))
ipcMain.handle("events:update", (_, id, changes) => updateEvent(id, changes))
ipcMain.handle("events:delete", (_, id) => deleteEvent(id))

ipcMain.handle("tasks:getByDate", (_, date) => getTasksByDate(date))
ipcMain.handle("tasks:create", (_, task) => createTask(task))
ipcMain.handle("tasks:update", (_, id, changes) => updateTask(id, changes))
ipcMain.handle("tasks:delete", (_, id) => deleteTask(id))