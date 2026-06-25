const { getDb } = require("./database")
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc")
const timezone = require("dayjs/plugin/timezone")

dayjs.extend(utc)
dayjs.extend(timezone)

function getEventsByDate(date) {
    const start = dayjs(date).utc().startOf("day")
    const end = start.add(1, "day")

    return getDb().prepare(`SELECT * 
                            FROM Events 
                            WHERE startDateTime >= ? 
                            AND startDateTime < ?
                            AND type = 'Event'
                            ORDER BY startDateTime ASC`).all(start.toISOString(), end.toISOString())
}

function getTasksByDate(date) {
    const start = dayjs(date).utc().startOf("day")
    const end = start.add(1, "day")

    return getDb().prepare(`SELECT * 
                            FROM Events 
                            WHERE startDateTime >= ? 
                            AND startDateTime < ?
                            AND type = 'Task'
                            ORDER BY startDateTime ASC`).all(start.toISOString(), end.toISOString())
}

function getUpcomingEventNotifications(date) {
    const start = dayjs(date).utc().startOf("day")
    const end = start.add(1, "day")

    return getDb().prepare(`SELECT * 
                            FROM Events 
                            WHERE startDateTime >= ? 
                            AND startDateTime < ?
                            AND reminderMinutes != 0
                            ORDER BY startDateTime ASC`).all(dayjs(date).utc().toISOString(), end.toISOString())
}

function createEvent(event) {
    const { calendarID, type, title, description, location, startDateTime, endDateTime, allDay, 
            recurrenceRule, reminderMinutes, alarm, color } = event
    const result = getDb().prepare(`INSERT INTO Events (calendarID, type, title, description, 
                                                        location, startDateTime, endDateTime, 
                                                        allDay, recurrenceRule, reminderMinutes, 
                                                        alarm, color) 
                                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
                   .run(calendarID, type, title, description, location, startDateTime, endDateTime, allDay, 
                        recurrenceRule, reminderMinutes, alarm, color)
    return { eventID: result.lastInsertRowid, ...event }
}

function updateEvent(id, changes) {
    const updatedChanges = { ...changes }
    updatedChanges.updatedAt = dayjs().utc().toISOString()

    const fields = Object.keys(updatedChanges).map(k => `${k} = ?`).join(", ")
    const values = Object.values(updatedChanges)
    getDb().prepare(`UPDATE Events SET ${fields} WHERE eventID = ?`).run(...values, id)
    return { eventID: id, ...updatedChanges }
}

function deleteEvent(id) {
    getDb().prepare(`DELETE FROM Events WHERE eventID = ?`).run(id)
    return { eventID: id }
}

module.exports = { getEventsByDate, getTasksByDate, getUpcomingEventNotifications, createEvent, updateEvent, deleteEvent }