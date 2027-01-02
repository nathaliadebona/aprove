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
        link TEXT NOT NULL UNIQUE,
        capa TEXT,
        capa_mimetype TEXT
    )
`);

try {
    db.exec('ALTER TABLE projetos ADD COLUMN capa TEXT');
} catch (erro) {

}

try {
    db.exec('ALTER TABLE projetos ADD COLUMN capa_mimetype TEXT');
} catch (erro) {
    
}

db.exec(`
    CREATE TABLE IF NOT EXISTS arquivos (
        id INTEGER PRIMARY KEY,
        projeto_id INTEGER NOT NULL REFERENCES projetos(id),
        nome TEXT NOT NULL,
        arquivo TEXT NOT NULL UNIQUE,
        tipo TEXT NOT NULL,
        mimetype TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pendente',
        nota TEXT,
        total_paginas INTEGER
    )
`);

try {
    db.exec('ALTER TABLE arquivos ADD COLUMN nota TEXT');
} catch (erro) {
    
}

try {
    db.exec('ALTER TABLE arquivos ADD COLUMN total_paginas INTEGER');
} catch (erro) {

}

db.exec(`
    CREATE TABLE IF NOT EXISTS comentarios (
        id INTEGER PRIMARY KEY,
        arquivo_id INTEGER NOT NULL REFERENCES arquivos(id),
        autor TEXT NOT NULL,
        texto TEXT NOT NULL,
        x REAL NOT NULL,
        y REAL NOT NULL,
        pagina INTEGER,
        resposta TEXT,
        largura REAL,
        altura REAL
    )
`);

try {
    db.exec('ALTER TABLE comentarios ADD COLUMN pagina INTEGER');
} catch (erro) {

}

try {
    db.exec('ALTER TABLE comentarios ADD COLUMN resposta TEXT');
} catch (erro) {
    
}

try {
    db.exec('ALTER TABLE comentarios ADD COLUMN largura REAL');
} catch (erro) {

}

try {
    db.exec('ALTER TABLE comentarios ADD COLUMN altura REAL');
} catch (erro) {

}

db.exec(`
    CREATE TABLE IF NOT EXISTS paginas (
        id INTEGER PRIMARY KEY,
        arquivo_id INTEGER NOT NULL REFERENCES arquivos(id),
        pagina INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pendente',
        UNIQUE (arquivo_id, pagina)
    )
`)

module.exports = db;