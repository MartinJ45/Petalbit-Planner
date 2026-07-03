const { getDb } = require("./database")

function createTaskCompletion(completion) {
  const { eventID, completedDateTime } = completion
	const result = getDb().prepare(`INSERT INTO TaskCompletions (eventID, completedDateTime) 
																	VALUES (?, ?)`)
									.run(eventID, completedDateTime)
	return { id: result.lastInsertRowid, ...completion }
}

function deleteTaskCompletion(completion) {
  const { eventID, completedDateTime } = completion
	getDb().prepare(`DELETE FROM TaskCompletions WHERE eventID = ? AND completedDateTime = ?`).run(eventID, completedDateTime)
	return { id: eventID }
}

module.exports = { createTaskCompletion, deleteTaskCompletion }