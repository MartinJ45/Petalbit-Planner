const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("planner", {
    getEventsByDate: (date) => ipcRenderer.invoke("events:getByDate", date),
    createEvent: (event) => ipcRenderer.invoke("events:create", event),
    updateEvent: (id, changes) => ipcRenderer.invoke("events:update", id, changes),
    deleteEvent: (id) => ipcRenderer.invoke("events:delete", id),

    getTasksByDate: (date) => ipcRenderer.invoke("tasks:getByDate", date),
    createTask: (task) => ipcRenderer.invoke("tasks:create", task),
    updateTask: (id, changes) => ipcRenderer.invoke("tasks:update", id, changes),
    deleteTask: (id) => ipcRenderer.invoke("tasks:delete", id),

    closeWindow: () => ipcRenderer.invoke("window:close"),
})