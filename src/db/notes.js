const { getDb } = require("./database")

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
    const fields = Object.keys(changes).map(k => `${k} = ?`).join(", ")
    const values = Object.values(changes)
    getDb().prepare(`UPDATE Notes SET ${fields} WHERE noteID = ?`).run(...values, id)
    return { noteID: id, ...changes }
}

function deleteNote(id) {
    getDb().prepare(`DELETE FROM Notes WHERE noteID = ?`).run(id)
    return { noteID: id }
}

module.exports = { getNotesByDate, createNote, updateNote, deleteNote }