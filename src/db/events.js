const { getDb } = require("./database")
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc")
const timezone = require("dayjs/plugin/timezone")
const customParseFormat = require("dayjs/plugin/customParseFormat")

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

function getEventsByDate(date) {
	const start = dayjs(date).startOf("day")
	const end = start.add(1, "day")

	return getDb().prepare(`SELECT * 
													FROM Events 
													WHERE startDateTime >= ? 
													AND startDateTime < ?
													AND type = 'Event'
													ORDER BY startDateTime ASC`).all(start.toISOString(), end.toISOString())
}

function getTasksByDate(date) {
	const start = dayjs(date).startOf("day")
	const end = start.add(1, "day")

	return getDb().prepare(`SELECT * 
													FROM Events 
													WHERE startDateTime >= ? 
													AND startDateTime < ?
													AND type = 'Task'
													ORDER BY startDateTime ASC`).all(start.toISOString(), end.toISOString())
}

function getRecurringEvents(date, type) {
	const start = dayjs(date).startOf("day")
	const end = start.add(1, "day")
	const dayOfWeek = start.format("dd").toUpperCase()
	const dayOfMonth = start.date()

	const recurEvents =  getDb().prepare(`SELECT *
																				FROM Events
																				WHERE startDateTime < ?
																				AND recurrenceRule != ''
																				AND type = ?`).all(start.toISOString(), type)
	
	const relevantEvents = recurEvents.filter((event) => 
		{
			if (event.recurrenceRule.includes("UNTIL")) {
				const recurEndDate = dayjs.utc(event.recurrenceRule.split("UNTIL=")[1].split(";")[0], "YYYYMMDD[T]HHmmss[Z]")
				if (recurEndDate < start) return false
			}
			if (event.recurrenceRule.includes("BYDAY")) {
				const daysOf = event.recurrenceRule.split("BYDAY=")[1].split(";")[0].split(",")
				if (!daysOf.includes(dayOfWeek)) return false
			} else if (event.recurrenceRule.includes("FREQ=WEEKLY")) {
				if (dayjs(event.startDateTime).format("dd").toUpperCase() !== dayOfWeek) return false
			}
			if (event.recurrenceRule.includes("FREQ=MONTHLY")) {
				if (dayjs(event.startDateTime).date() !== dayOfMonth) return false
			}
			if (event.recurrenceRule.includes("FREQ=YEARLY")) {
				if (dayjs(event.startDateTime).format("MM/DD") !== start.format("MM/DD")) return false
			}

			return true
		})
	
		return relevantEvents
}

function getUpcomingEventNotifications(date) {
	const start = dayjs(date).startOf("day")
	const end = start.add(1, "day")

	return getDb().prepare(`SELECT * 
													FROM Events 
													WHERE startDateTime >= ? 
													AND startDateTime < ?
													AND reminderMinutes != 0
													ORDER BY startDateTime ASC`).all(dayjs(date).toISOString(), end.toISOString())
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
	updatedChanges.updatedAt = dayjs().toISOString()

	const fields = Object.keys(updatedChanges).map(k => `${k} = ?`).join(", ")
	const values = Object.values(updatedChanges)
	getDb().prepare(`UPDATE Events SET ${fields} WHERE eventID = ?`).run(...values, id)
	return { eventID: id, ...updatedChanges }
}

function deleteEvent(id) {
	getDb().prepare(`DELETE FROM Events WHERE eventID = ?`).run(id)
	return { eventID: id }
}

module.exports = { getEventsByDate, getTasksByDate, getRecurringEvents, getUpcomingEventNotifications, 
                   createEvent, updateEvent, deleteEvent }