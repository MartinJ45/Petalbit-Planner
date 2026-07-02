const { getDb } = require("./database")

function createEventException(exception) {
  const { eventID, originalStartDateTime } = exception
	const result = getDb().prepare(`INSERT INTO EventExceptions (eventID, originalStartDateTime) 
																	VALUES (?, ?)`)
									.run(eventID, originalStartDateTime)
	return { id: result.lastInsertRowid, ...exception }
}

function deleteEventException(id) {
	getDb().prepare(`DELETE FROM EventExceptions WHERE id = ?`).run(id)
	return { id: id }
}

module.exports = { createEventException, deleteEventException }