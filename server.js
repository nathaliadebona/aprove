const express = require('express');
const db = require('./banco');
const app = express();
const PORTA = 3000;

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});