const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("planner", {
    getEventByID: (eventID) => ipcRenderer.invoke("events:getByID", eventID),
    getEventsByParentID: (parentEventID) => ipcRenderer.invoke("events:getByParentID", parentEventID),
    getEventsByDate: (date) => ipcRenderer.invoke("events:getByDate", date),
    getTasksByDate: (date) => ipcRenderer.invoke("events:getTasksByDate", date),
    getRecurringEvents: (date, type) => ipcRenderer.invoke("events:getRecurringEvents", date, type),
    createEvent: (event) => ipcRenderer.invoke("events:create", event),
    updateEvent: (id, changes) => ipcRenderer.invoke("events:update", id, changes),
    deleteEvent: (event) => ipcRenderer.invoke("events:delete", event),

    createTaskCompletion: (completion) => ipcRenderer.invoke("taskCompletions:create", completion),
    deleteTaskCompletion: (completion) => ipcRenderer.invoke("taskCompletions:delete", completion),

    createEventException: (exception) => ipcRenderer.invoke("eventExceptions:create", exception),
    deleteEventException: (id) => ipcRenderer.invoke("eventExceptions:delete", id),

    getNoteByDate: (date) => ipcRenderer.invoke("notes:getByDate", date),
    createNote: (note) => ipcRenderer.invoke("notes:create", note),
    updateNote: (id, changes) => ipcRenderer.invoke("notes:update", id, changes),
    deleteNote: (id) => ipcRenderer.invoke("notes:delete", id),

    createCalendar: (calendar) => ipcRenderer.invoke("calendars:create", calendar),
    updateCalendar: (id, changes) => ipcRenderer.invoke("calendars:update", id, changes),
    deleteCalendar: (id) => ipcRenderer.invoke("calendars:delete", id),

    closeWindow: () => ipcRenderer.invoke("window:close"),
    minimizeWindow: () => ipcRenderer.invoke("window:minimize"),
    setTheme: (theme) => ipcRenderer.send("set-theme", theme)
})