const { getDb } = require("./database")
const dayjs = require("dayjs")

function getEventsByDate(date) {
    return getDb().prepare(`SELECT * FROM Events WHERE eventDate = ? ORDER BY eventStartTime ASC`).all(date)
}

function getUpcomingEventNotifications(date) {
    const events = getDb().prepare(`SELECT * FROM Events 
                                    WHERE eventDate BETWEEN ? AND ?
                                    AND eventReminder != ''
                                    ORDER BY eventStartTime ASC`).all(date, dayjs(date).add(1, "day").format("YYYY-MM-DD"))

    return events
}

function getUpcomingEventAlarms(datetime) {
    const [date, startTime] = datetime.split(" ")
    const events = getDb().prepare(`SELECT * FROM Events 
                                    WHERE eventDate BETWEEN ? AND ?
                                    AND eventAlarm != ''
                                    ORDER BY eventStartTime ASC`).all(date, dayjs(date).add(1, "day"))

    return events
}

function createEvent(event) {
    const { eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, pattern, patternEndDate, eventReminder, eventAlarm, eventColor } = event
    const result = getDb().prepare(`INSERT INTO Events (eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, pattern, patternEndDate, eventReminder, eventAlarm, eventColor) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                          .run(eventTitle, eventDescription, eventLocation, eventDate, eventStartTime, eventEndTime, pattern, patternEndDate, eventReminder, eventAlarm, eventColor || "blue")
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

module.exports = { getEventsByDate, getUpcomingEventNotifications, getUpcomingEventAlarms, createEvent, updateEvent, deleteEvent }