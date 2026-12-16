const titulo = document.getElementById('projeto-titulo');
const copiarBtn = document.getElementById('copiar-btn');
const listaArquivos = document.querySelector('.lista-arquivos');
const adicionarBtn = document.getElementById('adicionar-btn');

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

const nomesTipo = {
    imagem: 'Imagem',
    pdf: 'PDF'
};

const nomesStatus = {
    pendente: 'Pendente'
};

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

async function carregarArquivos() {
    const resposta = await fetch(`/api/projetos/${id}/arquivos`);
    const arquivos = await resposta.json();

    for (const arquivo of arquivos) {
        const card = document.createElement('button');
        card.className = 'arquivo-card';

        const nome = document.createElement('strong');
        nome.className = 'arquivo-nome';
        nome.textContent = arquivo.nome;

        const tipo = document.createElement('span');
        tipo.className = 'arquivo-tipo';
        tipo.textContent = nomesTipo[arquivo.tipo];

        const status = document.createElement('span');
        status.className = 'projeto-status';
        status.textContent = nomesStatus[arquivo.status];

        card.append(nome, tipo, status);
        adicionarBtn.before(card);
    }
}

carregarProjeto();
carregarArquivos();