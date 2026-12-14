const titulo = document.getElementById('projeto-titulo');

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

async function carregarProjeto() {
    const resposta = await fetch(`/api/projetos/${id}`);
    const projeto = await resposta.json();

    titulo.textContent = projeto.nome;
}

carregarProjeto();