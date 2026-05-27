const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

ipcMain.handle("ping", () => {
    return "pong"
})

function createWindow() {
    console.log('DEV SERVER URL:', process.env.VITE_DEV_SERVER_URL)

    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        // frame: false,,
        show: false,
        hasShadow: false,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    })

    win.once("ready-to-show", () => {
        win.show()
    })

    if (process.env.VITE_DEV_SERVER_URL) {
        win.loadURL(process.env.VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(__dirname, "../dist/index.html"))
    }
}

app.whenReady().then(() => {
    createWindow()

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
})

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit()
})