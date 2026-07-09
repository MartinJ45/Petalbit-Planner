const { getDb } = require("./database")

function getTasksByDate(date) {
    return getDb().prepare(`SELECT * FROM Tasks WHERE taskDate = ?`).all(date)
}

function createTask(task) {
    const { taskTitle, taskDescription, taskDate, taskReminder, taskAlarm, taskColor } = task
    const result = getDb().prepare(`INSERT INTO Tasks (taskTitle, taskDescription, taskDate, taskReminder, taskAlarm, taskColor) VALUES (?, ?, ?, ?, ?, ?)`)
                          .run(taskTitle, taskDescription, taskDate, taskReminder, taskAlarm, taskColor ?? "#4e7adf")
    return { taskID: result.lastInsertRowid, ...task }
}

function updateTask(id, changes) {
    const fields = Object.keys(changes).map(k => `${k} = ?`).join(", ")
    const values = Object.values(changes)
    getDb().prepare(`UPDATE Tasks SET ${fields} WHERE taskID = ?`).run(...values, id)
    return { taskID: id, ...changes }
}

function deleteTask(id) {
    getDb().prepare(`DELETE FROM Tasks WHERE taskID = ?`).run(id)
    return { taskID: id }
}

module.exports = { getTasksByDate, createTask, updateTask, deleteTask }