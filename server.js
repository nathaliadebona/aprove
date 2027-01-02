const express = require('express');
const db = require('./banco');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const multer = require('multer');
const fs = require('fs');
const upload = multer({ dest: 'uploads/' });
process.loadEnvFile();
const app = express();
const PORTA = 3000;

app.use(session({
    secret: process.env.SEGREDO_SESSAO,
    resave: false,
    saveUninitialized: false
}));

function exigirLogin(req, res, next) {
    if (!req.session.usuarioId) {
        return res.redirect('/login.html');
    }
    next();
}

app.get('/dashboard.html', exigirLogin, (req, res) => {
    res.sendFile('privado/dashboard.html', { root: __dirname });
});

app.get('/projeto.html', exigirLogin, (req, res) => {
    res.sendFile('privado/projeto.html', { root: __dirname });
});

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.use(express.json());

app.post('/api/usuarios', (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ mensagem: 'erro.campos-conta' });
    }

    const senhaHash = bcrypt.hashSync(senha, 10);

    try {
        db.prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)')
        .run(nome, email, senhaHash);

        res.status(201).json({ mensagem: 'erro.conta-criada' });
    } catch (erro) {
        res.status(409).json({ mensagem: 'erro.email-existe' });
    }
});

app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;

    const usuario = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);

    if (!usuario || !bcrypt.compareSync(senha, usuario.senha_hash)) {
        return res.status(401).json({ mensagem: 'erro.login-invalido' })
    }

    req.session.usuarioId = usuario.id;

    res.json({ mensagem: 'Bem-vindo(a)!'});
});

app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ mensagem: 'Até logo!' });
    });
});

app.put('/api/usuarios/senha', exigirLogin, (req, res) => {
    const { senhaAtual, novaSenha, confirmarSenha } = req.body;
    
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
        return res.status(400).json({ mensagem: 'erro.campos-senha' });
    }

    const usuario = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.session.usuarioId);

    if (!bcrypt.compareSync(senhaAtual, usuario.senha_hash)) {
        return res.status(401).json({ mensagem: 'erro.senha-atual' })
    }

    if (novaSenha !== confirmarSenha) {
        return res.status(400).json({ mensagem: 'erro.senhas-diferentes' });
    }

    const senhaHash = bcrypt.hashSync(novaSenha, 10);

    db.prepare('UPDATE usuarios SET senha_hash = ? WHERE id = ?')
        .run(senhaHash, usuario.id)
        

    res.json({ mensagem: 'Senha alterada' });
});

app.post('/api/projetos', exigirLogin, (req, res) => {
    const { nome, cliente, senha } = req.body;

    if (!nome || !cliente || !senha) {
        return res.status(400).json({ mensagem: 'erro.campos-novo-projeto' });
    }

    const senhaHash = bcrypt.hashSync(senha, 10);
    const link = crypto.randomUUID();

    const resultado = db.prepare('INSERT INTO projetos (usuario_id, nome, cliente, senha_hash, link) VALUES (?, ?, ?, ?, ?)')
        .run(req.session.usuarioId, nome, cliente, senhaHash, link);

    res.status(201).json({ mensagem: 'Projeto criado!', id: resultado.lastInsertRowid });
});

app.get('/api/projetos', exigirLogin, (req, res) => {
    const projetos = db.prepare(`
        SELECT id, nome, cliente, link, capa,
            (SELECT id FROM arquivos WHERE projeto_id = projetos.id AND tipo = 'imagem' ORDER BY id LIMIT 1) AS capa_id
        FROM projetos
        WHERE usuario_id = ?
    `).all(req.session.usuarioId);

    for (const projeto of projetos) {
        const arquivos = db.prepare('SELECT id, tipo, status, total_paginas FROM arquivos WHERE projeto_id = ?')
            .all(projeto.id);

        projeto.status = calcularStatusProjeto(arquivos);
    }

    res.json(projetos);
});

app.get('/api/projetos/:id', exigirLogin, (req, res) => {
    const projeto = db.prepare('SELECT id, nome, cliente, link FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    const arquivos = db.prepare('SELECT id, nome, tipo, status, total_paginas FROM arquivos WHERE projeto_id = ?')
        .all(projeto.id);

    projeto.status = calcularStatusProjeto(arquivos);

    res.json(projeto);
});

app.delete('/api/projetos/:id', exigirLogin, (req, res) => {
    const projeto = db.prepare('SELECT id, nome, cliente, link, capa FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    const arquivos = db.prepare('SELECT arquivo FROM arquivos WHERE projeto_id = ?')
        .all(projeto.id);

    for (const arquivo of arquivos) {
        fs.rmSync(`uploads/${arquivo.arquivo}`, { force: true });
    }

    if (projeto.capa) {
        fs.rmSync(`uploads/${projeto.capa}`, { force: true });
    }

    db.prepare('DELETE FROM comentarios WHERE arquivo_id IN (SELECT id FROM arquivos WHERE projeto_id = ?)')
        .run(projeto.id);

    db.prepare('DELETE FROM paginas WHERE arquivo_id IN (SELECT id FROM arquivos WHERE projeto_id = ?)')
        .run(projeto.id);

    db.prepare('DELETE FROM arquivos WHERE projeto_id = ?')
        .run(projeto.id);

    db.prepare('DELETE FROM projetos WHERE id = ?')
        .run(projeto.id);

    res.json({ mensagem: 'Projeto removido.' });
});

app.put('/api/projetos/:id', exigirLogin, (req, res) => {
    const projeto = db.prepare('SELECT id, nome, cliente, link FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    const { nome, cliente, senha } = req.body;

    if (!nome || !cliente) {
        return res.status(400).json({ mensagem: 'erro.campos-projeto' });
    }

    db.prepare('UPDATE projetos SET nome = ?, cliente = ? WHERE id = ?').run(nome, cliente, projeto.id);

    if (senha) {
        const senhaHash = bcrypt.hashSync(senha, 10);

        db.prepare('UPDATE projetos SET senha_hash = ? WHERE id = ?').run(senhaHash, projeto.id);
    }

    res.json({ mensagem: 'Projeto atualizado.' });
});

app.put('/api/projetos/:id/capa', exigirLogin, upload.single('capa'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ mensagem: 'erro.capa-vazia' });
    }

    if (!req.file.mimetype.startsWith('image/')) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ mensagem: 'erro.capa-invalida' });
    }

    const projeto = db.prepare('SELECT id, capa FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    if (projeto.capa) {
        fs.rmSync(`uploads/${projeto.capa}`, { force: true });
    }

    db.prepare('UPDATE projetos SET capa = ?, capa_mimetype = ? WHERE id = ?')
        .run(req.file.filename, req.file.mimetype, projeto.id);

    res.json({ mensagem: 'Capa salva' });
});

app.get('/api/projetos/:id/capa', exigirLogin, (req, res) => {
    const arquivo = db.prepare(`
        SELECT capa, capa_mimetype
        FROM projetos
        WHERE id = ? AND usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!arquivo || !arquivo.capa) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    res.type(arquivo.capa_mimetype);

    res.sendFile(`uploads/${arquivo.capa}`, { root: __dirname });
});

app.post('/api/projetos/:id/arquivos', exigirLogin, upload.array('arquivos'), (req, res) => {
    const projeto = db.prepare('SELECT id FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        for (const arquivo of req.files) {
            fs.unlinkSync(arquivo.path);
        }
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    const temInvalido = req.files.some((arquivo) =>
        !arquivo.mimetype.startsWith('image/') && arquivo.mimetype !== 'application/pdf'
    ); 

    if (temInvalido) {
        for (const arquivo of req.files) {
            fs.unlinkSync(arquivo.path);
        }

        return res.status(400).json({ mensagem: 'erro.tipo-arquivo' });
    }

    for (const arquivo of req.files) {
        let tipo;

        if (arquivo.mimetype.startsWith('image/')) {
            tipo = 'imagem';
        } else {
            tipo = 'pdf';
        }

        db.prepare('INSERT INTO arquivos (projeto_id, nome, arquivo, tipo, mimetype) VALUES (?, ?, ?, ?, ?)')
            .run(projeto.id, arquivo.originalname, arquivo.filename, tipo, arquivo.mimetype);
    }

    res.json({ mensagem: 'Recebi!' });
});

app.get('/api/projetos/:id/arquivos', exigirLogin, (req, res) => {
    const projeto = db.prepare('SELECT id FROM projetos WHERE id = ? AND usuario_id = ?')
        .get(req.params.id, req.session.usuarioId);

    if (!projeto) {
        return res.status(404).json({ mensagem: 'erro.projeto-nao-encontrado' });
    }

    const arquivos = db.prepare('SELECT id, nome, tipo, status, nota FROM arquivos WHERE projeto_id = ?')
        .all(projeto.id);

    for (const arquivo of arquivos) {
        if (arquivo.tipo === 'pdf') {
            const paginas = db.prepare('SELECT pagina, status FROM paginas WHERE arquivo_id = ?')
                .all(arquivo.id);

            arquivo.paginas = paginas;
        }
    }

    res.json(arquivos);
});

app.get('/api/arquivos/:id/conteudo', exigirLogin, (req, res) => {
    const arquivo = db.prepare(`
        SELECT arquivos.arquivo, arquivos.mimetype
        FROM arquivos
        JOIN projetos ON projetos.id = arquivos.projeto_id
        WHERE arquivos.id = ? AND projetos.usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    res.type(arquivo.mimetype);

    res.sendFile(`uploads/${arquivo.arquivo}`, { root: __dirname });
});

app.delete('/api/arquivos/:id', exigirLogin, (req, res) => {
    const arquivo = db.prepare(`
        SELECT arquivos.id, arquivos.arquivo
        FROM arquivos
        JOIN projetos ON projetos.id = arquivos.projeto_id
        WHERE arquivos.id = ? AND projetos.usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    fs.rmSync(`uploads/${arquivo.arquivo}`, { force: true });

    db.prepare('DELETE FROM comentarios WHERE arquivo_id = ?')
        .run(arquivo.id);

    db.prepare('DELETE FROM paginas WHERE arquivo_id = ?')
        .run(arquivo.id);

    db.prepare('DELETE FROM arquivos WHERE id = ?').run(arquivo.id);

    res.json({ mensagem: 'Arquivo removido.' });
});

app.put('/api/arquivos/:id/conteudo', exigirLogin, upload.single('arquivo'), (req, res) => { 
    const arquivo = db.prepare(`
        SELECT arquivos.id, arquivos.arquivo
        FROM arquivos
        JOIN projetos ON projetos.id = arquivos.projeto_id
        WHERE arquivos.id = ? AND projetos.usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    if (!req.file) {
        return res.status(400).json({ mensagem: 'Envie um arquivo' });
    }

    const { nota } = req.body;

    fs.rmSync(`uploads/${arquivo.arquivo}`, { force: true });

    const tipo = req.file.mimetype === 'application/pdf' ? 'pdf' : 'imagem';

    db.prepare(`UPDATE arquivos SET nome = ?, arquivo = ?, tipo = ?, mimetype = ?, status = 'pendente', nota = ? WHERE id = ?`)
        .run(req.file.originalname, req.file.filename, tipo, req.file.mimetype, nota, arquivo.id);

    db.prepare('DELETE FROM comentarios WHERE arquivo_id = ?')
        .run(arquivo.id);

    db.prepare('DELETE FROM paginas WHERE arquivo_id = ?')
        .run(arquivo.id);

    res.json({ mensagem: 'ok' });
});

app.get('/api/arquivos/:id/comentarios', exigirLogin, (req, res) => {
    const arquivo = db.prepare(`
        SELECT arquivos.id, arquivos.arquivo
        FROM arquivos
        JOIN projetos ON projetos.id = arquivos.projeto_id
        WHERE arquivos.id = ? AND projetos.usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    const comentarios = db.prepare(`
        SELECT id, autor, texto, x, y, pagina, resposta, largura, altura
        FROM comentarios
        WHERE arquivo_id = ?
        ORDER BY id
    `).all(arquivo.id);

    res.json(comentarios);
});

app.put('/api/comentarios/:id/resposta', exigirLogin, (req, res) => {
    const { texto } = req.body;

    if (!texto || texto.trim() === '') {
        return res.status(400).json({ mensagem: 'erro.comentario-vazio' });
    }

    const comentario = db.prepare(`
        SELECT comentarios.id
        FROM comentarios
        JOIN arquivos ON arquivos.id = comentarios.arquivo_id
        JOIN projetos ON projetos.id = arquivos.projeto_id
        WHERE comentarios.id = ? AND projetos.usuario_id = ?
    `).get(req.params.id, req.session.usuarioId);

    if (!comentario) {
        return res.status(404).json({ mensagem: 'erro.comentario-nao-encontrado' });
    }

    db.prepare('UPDATE comentarios SET resposta = ? WHERE id = ?')
        .run(texto.trim(), comentario.id);

    res.json({ mensagem: 'Resposta salva.' });
});

function exigirCliente(req, res, next) {
    if (!req.session.projetoId) {
        return res.redirect(`/entrada.html?link=${req.query.link}`);
    }
    next();
}

app.get('/revisao.html', exigirCliente, (req, res) => {
    res.sendFile('privado/revisao.html', { root: __dirname });
});

function calcularStatusPDF(arquivo) {
    const paginas = db.prepare('SELECT status FROM paginas WHERE arquivo_id = ?')
        .all(arquivo.id);

    if (paginas.some((item) => item.status === 'ajustar')) {
        return 'ajustar';
    }

    const aprovadas = paginas.filter((item) => item.status === 'aprovado'); 

    if (aprovadas.length === arquivo.total_paginas) {
        return 'aprovado';
    }

    return arquivo.status;
}

function calcularStatusProjeto(arquivos) {
    const listaStatus = arquivos.map((arquivo) => {
        if (arquivo.tipo === 'pdf') {
            return calcularStatusPDF(arquivo);
        }

        return arquivo.status;
    });


    let statusProjeto;

    if (arquivos.length === 0) {
        statusProjeto = 'aguardando';
    } else if (listaStatus.includes('ajustar')) {
        statusProjeto = 'ajuste';
    } else if (listaStatus.includes('pendente')) {
        statusProjeto = 'aguardando';
    } else {
        statusProjeto = 'aprovado';
    }

    return statusProjeto;
}

app.get('/api/revisao', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' })
    }

    const projeto = db.prepare('SELECT id, nome FROM projetos WHERE id = ?')
        .get(req.session.projetoId);

    const arquivos = db.prepare('SELECT id, nome, tipo, status, nota, total_paginas FROM arquivos WHERE projeto_id = ?')
        .all(req.session.projetoId);

    for (const arquivo of arquivos) {
        if (arquivo.tipo === 'pdf') {
            const paginas = db.prepare('SELECT pagina, status FROM paginas WHERE arquivo_id = ?')
                .all(arquivo.id);

            arquivo.paginas = paginas;
        }
    }

    const statusProjeto = calcularStatusProjeto(arquivos);

    res.json({ nome: projeto.nome, status: statusProjeto, arquivos: arquivos });
});

app.get('/api/revisao/arquivos/:id/conteudo', exigirCliente, (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    const arquivo = db.prepare('SELECT arquivo, mimetype FROM arquivos WHERE id = ? and projeto_id = ?')
        .get(req.params.id, req.session.projetoId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    } 

    res.type(arquivo.mimetype);

    res.sendFile(`uploads/${arquivo.arquivo}`, { root: __dirname });
});

app.put('/api/revisao/status', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    db.prepare("UPDATE arquivos SET status = 'aprovado' WHERE projeto_id = ?")
        .run(req.session.projetoId);

    db.prepare('DELETE FROM paginas WHERE arquivo_id IN (SELECT id FROM arquivos WHERE projeto_id = ?)')
        .run(req.session.projetoId);
        
    res.json({ mensagem: 'Tudo aprovado.' });
});

app.put('/api/revisao/arquivos/:id/status', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    const { status, pagina, totalPaginas } = req.body;

    if (!['aprovado', 'ajustar'].includes(status)) {
        return res.status(400).json({ mensagem: 'erro.status-invalido' });
    }

    const arquivo = db.prepare('SELECT tipo FROM arquivos WHERE id = ? AND projeto_id = ?')
        .get(req.params.id, req.session.projetoId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    if (arquivo.tipo === 'pdf') {
        if (!Number.isInteger(pagina) || !Number.isInteger(totalPaginas) || pagina < 1 || pagina > totalPaginas) {
            return res.status(400).json({ mensagem: 'erro.pagina-invalida' });
        }

        db.prepare(`
            INSERT INTO paginas (arquivo_id, pagina, status) VALUES (?, ?, ?)
            ON CONFLICT (arquivo_id, pagina) DO UPDATE SET status = excluded.status
        `)
            .run(req.params.id, pagina, status);

        db.prepare('UPDATE arquivos SET total_paginas = ? WHERE id = ?')
            .run(totalPaginas, req.params.id);

        return res.json({ mensagem: 'Status atualizado' });
    }

    const resultado = db.prepare('UPDATE arquivos SET status = ? WHERE id = ? AND projeto_id = ?')
        .run(status, req.params.id, req.session.projetoId);

    if (resultado.changes === 0) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }

    res.json({ mensagem: 'Status atualizado' });
});

app.post('/api/revisao/arquivos/:id/comentarios', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    const { texto, x, y, pagina, largura, altura } = req.body;

    if (!texto || texto.trim() === '') {
         return res.status(400).json({ mensagem: 'erro.comentario-vazio' });
    }

    if (typeof x !== 'number' || x < 0 || x > 100 || typeof y !== 'number' || y < 0 || y > 100) {
        return res.status(400).json({ mensagem: 'erro.posicao-invalida' });
    }

    if (largura !== undefined || altura !== undefined) {
        if (typeof largura !== 'number' || largura <= 0 || largura > 100 || typeof altura !== 'number' || altura <= 0 || altura > 100) {
            return res.status(400).json({ mensagem: 'erro.posicao-invalida' });
        }
    }

    if (!Number.isInteger(pagina) || pagina < 1) {
        return res.status(400).json({ mensagem: 'erro.pagina-invalida' });
    }

    const arquivo = db.prepare('SELECT id FROM arquivos WHERE id = ? AND projeto_id = ?')
        .get(req.params.id, req.session.projetoId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }   
    
    db.prepare('INSERT INTO comentarios (arquivo_id, autor, texto, x, y, pagina, largura, altura) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(arquivo.id, req.session.clienteNome, texto.trim(), x, y, pagina, largura ?? null, altura ?? null);

    res.status(201).json({ mensagem: 'Comentário salvo.' });
});

app.get('/api/revisao/arquivos/:id/comentarios', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    const arquivo = db.prepare('SELECT id FROM arquivos WHERE id = ? AND projeto_id = ?')
        .get(req.params.id, req.session.projetoId);

    if (!arquivo) {
        return res.status(404).json({ mensagem: 'erro.arquivo-nao-encontrado' });
    }  

    const comentarios = db.prepare('SELECT id, autor, texto, x, y, pagina, resposta, largura, altura FROM comentarios WHERE arquivo_id = ? ORDER BY id')
        .all(arquivo.id);

    const comentariosComDono = comentarios.map((comentario) => {
        return { ...comentario, meu: comentario.autor === req.session.clienteNome };
    });

    res.json(comentariosComDono);
});

app.put('/api/revisao/comentarios/:id', exigirCliente, (req, res) => {
    const { texto } = req.body;

    if (!texto || texto.trim() === '') {
        return res.status(400).json({ mensagem: 'erro.comentario-vazio' });
    }

    const comentario = db.prepare(`
        SELECT id, autor FROM comentarios
        WHERE id = ? AND arquivo_id IN (SELECT id FROM arquivos WHERE projeto_id = ?)
    `).get(req.params.id, req.session.projetoId);

    if (!comentario) {
        return res.status(404).json({ mensagem: 'erro.comentario-nao-encontrado' });
    }

    if (comentario.autor !== req.session.clienteNome) {
        return res.status(403).json({ mensagem: 'erro.comentario-alheio' });
    }

    db.prepare('UPDATE comentarios SET texto = ? WHERE id = ?')
        .run(texto.trim(), comentario.id);

    res.json({ mensagem: 'Comentário atualizado.' });
});

app.delete('/api/revisao/comentarios/:id', (req, res) => {
    if (!req.session.projetoId) {
        return res.status(401).json({ mensagem: 'erro.acesso-antes' });
    }

    const comentario = db.prepare(`
        SELECT id, autor FROM comentarios
        WHERE id = ? AND arquivo_id IN (SELECT id FROM arquivos WHERE projeto_id = ?)
    `).get(req.params.id, req.session.projetoId);

    if (!comentario) {
        return res.status(404).json({ mensagem: 'erro.comentario-nao-encontrado' });
    }

    if (comentario.autor !== req.session.clienteNome) {
        return res.status(403).json({ mensagem: 'erro.comentario-alheio' });
    }

    db.prepare('DELETE FROM comentarios WHERE id = ?').run(comentario.id);

    res.json({ mensagem: 'Comentário removido.' });
});

app.get('/api/entrada/:link', (req, res) => {
    const projeto = db.prepare(`
        SELECT nome,
            (SELECT nome FROM usuarios WHERE id = projetos.usuario_id) AS enviado_por,
            (SELECT COUNT(*) FROM arquivos WHERE projeto_id = projetos.id) AS total_arquivos
        FROM projetos
        WHERE link = ?
    `).get(req.params.link);

    if (!projeto) {
        return res.status(404).json({ mensagem: 'Link inválido.' });
    }

    res.json(projeto);
});

app.post('/api/entrada/:link', (req, res) => {
    const { nome, senha } = req.body;

    if (!nome || !senha) {
        return res.status(400).json({ mensagem: 'erro.campos-entrada' });
    }

    const projeto = db.prepare('SELECT * FROM projetos WHERE link = ?')
        .get(req.params.link);

    if (!projeto || !bcrypt.compareSync(senha, projeto.senha_hash)) {
        return res.status(401).json({ mensagem: 'erro.senha-incorreta' });
    }

    req.session.projetoId = projeto.id;
    req.session.clienteNome = nome;

    res.json({ mensagem: 'Acesso liberado!' });
});

app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});