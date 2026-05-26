const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("planner", {
    ping: () => ipcRenderer.invoke("ping")
})