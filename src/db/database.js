const Database = require("better-sqlite3")
const { app } = require("electron")
const path = require("path")
const runMigrations = require("./migration.js")

let db

function initDb() {
    const dbPath = path.join(app.getPath("userData"), "petalbitplanner.db")
    db = new Database(dbPath)
    db.pragma("journal_mode = WAL")
    db.pragma("busy_timeout = 5000")

    db.exec(`
        CREATE TABLE IF NOT EXISTS Calendars(
            calendarID          INTEGER PRIMARY KEY AUTOINCREMENT,
            name                TEXT NOT NULL,
            color               TEXT DEFAULT "#4e7adf",
            provider            TEXT,
            remoteCalendarID    TEXT
        );

        CREATE TABLE IF NOT EXISTS Events (
            eventID                 INTEGER PRIMARY KEY AUTOINCREMENT,
            parentEventID           INTEGER,
            calendarID              INTEGER NOT NULL,
            type                    TEXT,   -- 'Event' | 'Task'
            isComplete              INTEGER DEFAULT 0,
            title                   TEXT,
            description             TEXT,
            location                TEXT,
            startDateTime           TEXT NOT NULL,
            endDateTime             TEXT,
            allDay                  INTEGER DEFAULT 0,
            recurrenceRule          TEXT,
            originalStartDateTime   TEXT,
            reminderMinutes         INTEGER DEFAULT 0,
            alarm                   INTEGER DEFAULT 0,
            color                   TEXT DEFAULT "#4e7adf",
            createdAt               TEXT DEFAULT CURRENT_TIMESTAMP,
            updatedAt               TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (calendarID)    REFERENCES Calendars(calendarID),
            FOREIGN KEY (parentEventID) REFERENCES Events(eventID)
        );

        CREATE TABLE IF NOT EXISTS TaskCompletions (
            id                      INTEGER PRIMARY KEY AUTOINCREMENT,
            eventID                 INTEGER NOT NULL,
            completedDateTime       TEXT NOT NULL,

            FOREIGN KEY (eventID) REFERENCES Events(eventID)
        );

        CREATE TABLE IF NOT EXISTS EventExceptions (
            id                      INTEGER PRIMARY KEY AUTOINCREMENT,
            eventID                 INTEGER NOT NULL,
            originalStartDateTime   TEXT NOT NULL,

            FOREIGN KEY (eventID) REFERENCES Events(eventID)
        );

        CREATE TABLE IF NOT EXISTS Notes (
            noteID      INTEGER PRIMARY KEY AUTOINCREMENT,
            content     TEXT,
            date        TEXT,
            createdAt   TEXT DEFAULT CURRENT_TIMESTAMP,
            updatedAt   TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS EventSync (
            syncID          INTEGER PRIMARY KEY AUTOINCREMENT,
            eventID         INTEGER NOT NULL,
            provider        TEXT,
            remoteEventID   TEXT,
            iCalUID         TEXT,
            etag            TEXT,
            lastSyncedAt    TEXT,
            FOREIGN KEY (eventID)
                REFERENCES Events(eventID)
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