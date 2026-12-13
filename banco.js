const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('aprove.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL
    )
`);

module.exports = db;