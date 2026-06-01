const { getDb } = require("./database")

function getTasksByDate(date) {
    return getDb().prepare(`SELECT * FROM Tasks WHERE taskDate = ?`).all(date)
}

function createTask(task) {
    const { taskTitle, taskDescription, taskLocation, taskDate, taskTime, taskDuration, taskColor } = task
    const result = getDb().prepare(`INSERT INTO Tasks (taskTitle, taskDescription, taskLocation, taskDate, taskTime, taskDuration, taskColor) VALUES (?, ?, ?, ?, ?, ?, ?)`)
                          .run(taskTitle, taskDescription, taskLocation, taskDate, taskTime, taskDuration, taskColor ?? "blue")
    return { taskID: result.lastInsertRowid, ...task }
}

function updateTask(id, changes) {
    const fields = Object.keys(changes).map(k => `${k} = ?`).join(", ")
    const values = Object.values(changes)
    getDb().prepare(`UPDATE tasks SET ${fields} WHERE taskID = ?`).run(...values, id)
    return { taskID: id, ...changes }
}

function deleteTask(id) {
    getDb().prepare(`DELETE FROM Tasks WHERE taskID = ?`).run(id)
    return { taskID: id }
}

module.exports = { getTasksByDate, createTask, updateTask, deleteTask }