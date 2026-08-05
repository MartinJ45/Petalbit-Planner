const { app, BrowserWindow, ipcMain } = require("electron")
const path = require("path")
const { initDb, getDb } = require("../src/db/database")
const { initNotifications } = require("./notifications")
require("../electron/ipcHandlers")

const WIDTH = 1045;
const HEIGHT = 736;
const STORAGE_KEY = "currentCalendarID"

app.setAppUserModelId('com.martinjimenez.petalbitplanner') 

let win;

function createWindow() {
    win = new BrowserWindow({
        width: WIDTH,
        height: HEIGHT,
        frame: false,
        show: false,
        hasShadow: false,
        transparent: true,
        icon: path.join(__dirname, "..", "assets", "base", "icon.png"),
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

function initCalendar() {
    const result = getDb().prepare(`SELECT calendarID FROM Calendars LIMIT 1`).get()
    if (!result) {
        getDb().prepare(`INSERT INTO Calendars (name) VALUES (?)`).run("DEFAULT")
    }
}

ipcMain.handle("window:minimize", () => {
    win.minimize()
})

ipcMain.handle("window:close", () => {
    app.quit()
})

app.whenReady().then(() => {
    initDb()
    initCalendar()
    createWindow()
    initNotifications()

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
})

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit()
})

ipcMain.on("set-theme", (event, theme) => {
    // placeholder
})