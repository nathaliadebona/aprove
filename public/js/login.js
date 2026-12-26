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
        formTitulo.textContent = t('login.entrar');
        trocarBtn.textContent = t('criar-conta.btn');
        enviarBtn.textContent = t('login.entrar');
    } else {
        formTitulo.textContent = t('criar-conta.btn');
        trocarBtn.textContent = t('conta-existente.btn');
        enviarBtn.textContent = t('criar-conta.btn');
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
            mensagem.textContent = t(dados.mensagem);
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
    mensagem.textContent = t(dados.mensagem);
});

verSenhaBtn.addEventListener('click', () => {
    if (campoSenha.type === 'password') {
        campoSenha.type = 'text';
        verSenhaBtn.textContent = t('ocultar-senha.btn');
        verSenhaBtn.setAttribute('aria-label', t('login.ocultar-senha.aria'));
    } else {
        campoSenha.type = 'password';
        verSenhaBtn.textContent = t('mostrar-senha.btn');
        verSenhaBtn.setAttribute('aria-label', t('login.ver-senha.aria'));
    }
});

idiomaBtn.addEventListener('click', () => {
    if (!criarNome.hidden) {
        sessionStorage.setItem('modo-login', 'criar');
    }
});

if (sessionStorage.getItem('modo-login') === 'criar') {
    trocarBtn.click();
    sessionStorage.removeItem('modo-login');
}