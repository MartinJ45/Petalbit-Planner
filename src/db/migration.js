const fs = require("fs")
const path = require("path")

const MIGRATIONS_DIR = path.join(process.cwd(), "src/db/migrations")

function runMigrations(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS Migrations (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT UNIQUE,
            appliedAt   TEXT DEFAULT CURRENT_TIMESTAMP
        );
        `)
    
    const applied = db.prepare("SELECT name FROM Migrations").all().map(r => r.name)

    const files = fs.readdirSync(MIGRATIONS_DIR).sort()

    for (const file of files) {
        if (applied.includes(file)) {
            continue
        }
        const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8")

        db.exec("BEGIN")
        try {
            db.exec(sql)
            db.prepare("INSERT INTO Migrations (name) VALUES (?)").run(file)
            db.exec("COMMIT")
        } catch (err) {
            db.exec("ROLLBACK")
            throw err
        }
    }

    return []
}

module.exports = runMigrations