const { getDb } = require("./database")
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc")
const timezone = require("dayjs/plugin/timezone")

dayjs.extend(utc)
dayjs.extend(timezone)

function getNotesByDate(date) {
    return getDb().prepare(`SELECT * FROM Notes WHERE date = ?`).get(date)
}

function createNote(note) {
    const { content, date } = note
    const result = getDb().prepare(`INSERT INTO Notes (content, date) VALUES (?, ?)`)
                          .run(content, date)
    return { noteID: result.lastInsertRowid, ...note }
}

function updateNote(id, changes) {
    const updatedChanges = { ...changes }
    updatedChanges.updatedAt = dayjs().utc().toISOString()

    const fields = Object.keys(updatedChanges).map(k => `${k} = ?`).join(", ")
    const values = Object.values(updatedChanges)
    getDb().prepare(`UPDATE Notes SET ${fields} WHERE noteID = ?`).run(...values, id)
    return { noteID: id, ...updatedChanges }
}

function deleteNote(id) {
    getDb().prepare(`DELETE FROM Notes WHERE noteID = ?`).run(id)
    return { noteID: id }
}

module.exports = { getNotesByDate, createNote, updateNote, deleteNote }