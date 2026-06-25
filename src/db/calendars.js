const { getDb } = require("./database")

function createCalendar(calendar) {
    const { name, color } = calendar
    const result = getDb().prepare(`INSERT INTO Calendars (name, color) VALUES (?, ?)`)
                          .run(name, color)
    return { calendarID: result.lastInsertRowid, ...calendar }
}

function updateCalendar(id, changes) {
    const fields = Object.keys(changes).map(k => `${k} = ?`).join(", ")
    const values = Object.values(changes)
    getDb().prepare(`UPDATE Calendars SET ${fields} WHERE calendarID = ?`).run(...values, id)
    return { calendarID: id, ...changes }
}

function deleteCalendar(id) {
    getDb().prepare(`DELETE FROM Calendars WHERE calendarID = ?`).run(id)
    return { calendarID: id }
}

module.exports = { createCalendar, updateCalendar, deleteCalendar }