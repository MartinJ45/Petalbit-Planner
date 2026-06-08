const { getDb } = require("./database")

function getEventsByDate(date) {
    return getDb().prepare(`SELECT * FROM Events WHERE eventDate = ? ORDER BY eventStartTime ASC`).all(date)
}

function createEvent(event) {
    const { eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, eventReminder, eventAlarm, eventColor } = event
    const result = getDb().prepare(`INSERT INTO Events (eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, eventReminder, eventAlarm, eventColor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                          .run(eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, eventReminder, eventAlarm, eventColor || "blue")
    return { eventID: result.lastInsertRowid, ...event }
}

function updateEvent(id, changes) {
    const fields = Object.keys(changes).map(k => `${k} = ?`).join(", ")
    const values = Object.values(changes)
    getDb().prepare(`UPDATE Events SET ${fields} WHERE eventID = ?`).run(...values, id)
    return { eventID: id, ...changes }
}

function deleteEvent(id) {
    getDb().prepare(`DELETE FROM Events WHERE eventID = ?`).run(id)
    return { eventID: id }
}

module.exports = { getEventsByDate, createEvent, updateEvent, deleteEvent }