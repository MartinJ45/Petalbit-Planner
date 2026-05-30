const { contextBridge, ipcRenderer } = require("electron")

contextBridge.exposeInMainWorld("planner", {
    closeWindow: () => ipcRenderer.invoke("window:close")
})