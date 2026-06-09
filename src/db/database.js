const Database = require("better-sqlite3")
const { app } = require("electron")
const path = require("path")
const runMigrations = require("./migration.js")

let db

function initDb() {
    const dbPath = path.join(app.getPath("userData"), "planner.db")
    db = new Database(dbPath)
    db.pragma("journal_mode = WAL")
    db.pragma("busy_timeout = 5000")

    db.exec(`
        CREATE TABLE IF NOT EXISTS Tasks (
            taskID          INTEGER PRIMARY KEY AUTOINCREMENT,
            taskTitle       TEXT NOT NULL,
            taskDescription TEXT,
            taskDate        TEXT,
            taskReminder    TEXT,
            taskAlarm       TEXT,
            taskColor       TEXT DEFAULT "blue",
            taskIsDone      INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS Events (
            eventID             INTEGER PRIMARY KEY AUTOINCREMENT,
            eventTitle          TEXT NOT NULL,
            eventDescription    TEXT,
            eventLocation       TEXT,
            eventDate           TEXT,
            eventStartTime      TEXT,
            eventEndTime        INTEGER,
            pattern             TEXT,
            patternEndDate      TEXT,
            eventReminder       TEXT,
            eventAlarm          TEXT,
            eventColor          TEXT DEFAULT "blue"
        );

        CREATE TABLE IF NOT EXISTS Notes (
            noteID      INTEGER PRIMARY KEY AUTOINCREMENT,
            noteContent TEXT,
            noteDate   TEXT
        );
        `)
    
    runMigrations(db)
    return db
}

function getDb() {
    if (!db) throw new Error("Database not initialized")
    return db
}

module.exports = { initDb, getDb }