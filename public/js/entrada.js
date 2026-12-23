const titulo = document.querySelector('.nome-projeto');
const projetoInfo = document.querySelector('.projeto-info')
const formulario = document.getElementById('entrada-cliente');
const campoNome = document.getElementById('nome-cliente');
const campoSenha = document.getElementById('senha-cliente');
const mensagem = document.getElementById('mensagem');
const verSenhaBtn = document.getElementById('ver-senha-cliente');

const parametros = new URLSearchParams(window.location.search);
const link = parametros.get('link');

async function carregarEntrada() {
    const resposta = await fetch(`/api/entrada/${link}`);
    const projeto = await resposta.json();

    titulo.textContent = projeto.nome;

    const palavraArquivos = projeto.total_arquivos === 1 ? t('entrada.arquivo.singular') : t('entrada.arquivo.plural');

    projetoInfo.textContent = `${t('entrada.enviado-por')} ${projeto.enviado_por} · ${projeto.total_arquivos} ${palavraArquivos}`;
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const resposta = await fetch(`/api/entrada/${link}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: campoNome.value, senha: campoSenha.value })
    });

    const dados = await resposta.json();

    if (resposta.ok) {
        window.location.href = `/revisao.html?link=${link}`;
    } else {
        mensagem.textContent = t(dados.mensagem);
    }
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

carregarEntrada();

