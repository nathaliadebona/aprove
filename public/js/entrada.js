const titulo = document.querySelector('.nome-projeto');

const parametros = new URLSearchParams(window.location.search);
const link = parametros.get('link');

async function carregarEntrada() {
    const resposta = await fetch(`/api/entrada/${link}`);
    const projeto = await resposta.json();

    titulo.textContent = projeto.nome;
}

carregarEntrada();

