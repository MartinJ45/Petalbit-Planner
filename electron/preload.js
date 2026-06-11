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

    getNotesByDate: (date) => ipcRenderer.invoke("notes:getByDate", date),
    createNote: (note) => ipcRenderer.invoke("notes:create", note),
    updateNote: (id, changes) => ipcRenderer.invoke("notes:update", id, changes),
    deleteNote: (id) => ipcRenderer.invoke("notes:delete", id),

    closeWindow: () => ipcRenderer.invoke("window:close"),
    minimizeWindow: () => ipcRenderer.invoke("window:minimize"),
    setTheme: (theme) => ipcRenderer.send("set-theme", theme)
})