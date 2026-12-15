const criarNome = document.getElementById('novo-nome');
const trocarBtn = document.getElementById('trocar-btn');
const formTitulo = document.getElementById('form-titulo');
const enviarBtn = document.getElementById('enviar-btn');
const loginForm = document.getElementById('login-form');
const campoNome = document.getElementById('nome-criar');
const campoEmail = document.getElementById('email-login');
const campoSenha = document.getElementById('senha-login');
const mensagem = document.getElementById('mensagem');
const verSenhaBtn = document.getElementById('ver-senha');

trocarBtn.addEventListener('click', () => {
    criarNome.hidden = !criarNome.hidden;

    if (criarNome.hidden) {
        formTitulo.textContent = 'Entrar';
        trocarBtn.textContent = 'Criar conta';
        enviarBtn.textContent = 'Entrar';
    } else {
        formTitulo.textContent = 'Criar conta';
        trocarBtn.textContent = 'Já tenho conta';
        enviarBtn.textContent = 'Criar conta';
    }

    mensagem.textContent = '';
});

loginForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    // ENTRAR
    if (criarNome.hidden) {
        const resposta = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: campoEmail.value,
                senha: campoSenha.value
            })
        });

        const dados = await resposta.json();

        if (resposta.ok) {
            window.location.href = '/dashboard.html';
        } else {
            mensagem.textContent = dados.mensagem;
        }

        return;
    }

    // CRIAR CONTA
    const resposta = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nome: campoNome.value,
            email: campoEmail.value,
            senha: campoSenha.value
        })
    });

    const dados = await resposta.json();
    mensagem.textContent = dados.mensagem;
});

verSenhaBtn.addEventListener('click', () => {
    if (campoSenha.type === 'password') {
        campoSenha.type = 'text';
        verSenhaBtn.textContent = 'Ocultar';
        verSenhaBtn.setAttribute('aria-label', 'Ocultar senha');
    } else {
        campoSenha.type = 'password';
        verSenhaBtn.textContent = 'Mostrar';
        verSenhaBtn.setAttribute('aria-label', 'Mostrar senha');
    }
});