const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")
const { initDb } = require("../src/db/database")
require("./ipcHandlers")

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

const WIDTH = 1136;
const HEIGHT = 800;

function createWindow() {
    const win = new BrowserWindow({
        width: WIDTH,
        height: HEIGHT,
        frame: false,
        show: false,
        hasShadow: false,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    })

    win.setAspectRatio(WIDTH / HEIGHT)

    win.once("ready-to-show", () => {
        win.show()
    })

    if (process.env.VITE_DEV_SERVER_URL) {
        win.loadURL(process.env.VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(__dirname, "../dist/index.html"))
    }
}

ipcMain.handle("window:close", () => {
    app.quit()
})

app.whenReady().then(() => {
    initDb()
    createWindow()

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
})

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit()
})