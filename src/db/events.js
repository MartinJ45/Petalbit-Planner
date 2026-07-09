const { getDb } = require("./database")
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc")
const timezone = require("dayjs/plugin/timezone")
const customParseFormat = require("dayjs/plugin/customParseFormat")

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

function isTaskComplete(task, date) {
  const startTime = dayjs(task.startDateTime).set("year", dayjs(date).year())
                                             .set("month", dayjs(date).month())
                                             .set("date", dayjs(date).date()).toISOString()
  const result = getDb().prepare(`SELECT * 
                                  FROM TaskCompletions 
                                  WHERE eventID = ?
                                  AND completedDateTime = ?`).all(task.eventID, startTime)
  
	return result.length > 0 ? 1 : 0
}

function getEventByID(eventID) {
	return getDb().prepare(`SELECT *
													FROM Events
													WHERE eventID = ?
													LIMIT 1`).all(eventID)[0]
}

function getEventsByParentID(parentEventID) {
	return getDb().prepare(`SELECT *
													FROM Events
													WHERE parentEventID = ?
													LIMIT 1`).all(parentEventID)
}

function getEventsByDate(date) {
	const start = dayjs(date).startOf("day")
	const end = start.add(1, "day")

	const events = getDb().prepare(`SELECT * 
																	FROM Events 
																	WHERE startDateTime >= ? 
																	AND startDateTime < ?
																	AND type = 'Event'
																	ORDER BY startDateTime ASC`).all(start.toISOString(), end.toISOString())
	
	// Filters out parents of recurring events
	const filteredEvents = events.filter((event) => !event.recurrenceRule || !!event.parentEventID)

	return filteredEvents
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
																				AND parentEventID IS NULL
																				AND type = ?`).all(end.toISOString(), type)
	const relevantEvents = recurEvents.filter((event) => 
		{
			const startTime = dayjs(event.startDateTime).set("year", dayjs(date).year())
																									.set("month", dayjs(date).month())
																									.set("date", dayjs(date).date()).toISOString()
			const updateOverride = getDb().prepare(`SELECT *
																							FROM Events
																							WHERE parentEventID = ?
																							AND originalStartDateTime = ?`).all(event.eventID, startTime)
			const deleteOverride = getDb().prepare(`SELECT *
																							FROM EventExceptions
																							WHERE eventID = ?
																							AND originalStartDateTime = ?`).all(event.eventID, startTime)											
			if (updateOverride.length > 0 || deleteOverride.length > 0) {
				return false
			}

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
		}).map(event => {
			if (type === "Task") {
				const isComplete = isTaskComplete(event, date)
				return { ...event, isComplete : isComplete }
			} else {
				return event
			}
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
	const { parentEventID, calendarID, type, title, description, location, startDateTime, endDateTime, allDay, 
					recurrenceRule, originalStartDateTime, reminderMinutes, alarm, color } = event
	const result = getDb().prepare(`INSERT INTO Events (parentEventID, calendarID, type, title, description, 
																											location, startDateTime, endDateTime, 
																											allDay, recurrenceRule, originalStartDateTime, 
																											reminderMinutes, alarm, color) 
																	VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
									.run(parentEventID ?? null, calendarID, type, title, description, location, startDateTime, 
											endDateTime, allDay, recurrenceRule, originalStartDateTime, reminderMinutes, alarm, color)
	return { eventID: result.lastInsertRowid, ...event }
}

function updateEvent(id, changes) {
	const updatedChanges = { ...changes }
	updatedChanges.updatedAt = dayjs().toISOString()

	const fields = Object.keys(updatedChanges).map(k => `${k} = ?`).join(", ")
	const values = Object.values(updatedChanges)
	getDb().prepare(`UPDATE Events SET ${fields} WHERE eventID = ?`).run(...values, id)

	return getDb().prepare(`SELECT * FROM Events WHERE eventID = ?`).get(id)
}

function deleteEvent(event) {
	getDb().prepare(`DELETE FROM TaskCompletions WHERE eventID = ?`).run(event.eventID)
	getDb().prepare(`DELETE FROM EventExceptions WHERE eventID = ?`).run(event.eventID)
	getDb().prepare(`DELETE FROM Events WHERE parentEventID = ?`).run(event.eventID)
	getDb().prepare(`DELETE FROM Events WHERE eventID = ?`).run(event.eventID)
	return event
}

module.exports = { getEventByID, getEventsByParentID, getEventsByDate, getTasksByDate, getRecurringEvents, getUpcomingEventNotifications, 
                   createEvent, updateEvent, deleteEvent }