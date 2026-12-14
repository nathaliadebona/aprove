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

db.exec(`
    CREATE TABLE IF NOT EXISTS projetos (
        id INTEGER PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        nome TEXT NOT NULL,
        cliente TEXT NOT NULL,
        senha_hash TEXT NOT NULL,
        link TEXT NOT NULL UNIQUE
    )
`);

module.exports = db;