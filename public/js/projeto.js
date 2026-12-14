const titulo = document.getElementById('projeto-titulo');
const copiarBtn = document.getElementById('copiar-btn');

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

async function carregarProjeto() {
    const resposta = await fetch(`/api/projetos/${id}`);
    const projeto = await resposta.json();

    titulo.textContent = projeto.nome;

    copiarBtn.addEventListener('click', () => {
        const enderecoCliente = `${window.location.origin}/entrada.html?link=${projeto.link}`;
        navigator.clipboard.writeText(enderecoCliente);

        copiarBtn.textContent = 'Link copiado!'
    });
}

carregarProjeto();