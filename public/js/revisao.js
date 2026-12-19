const projetoTitulo = document.getElementById('projeto-titulo');
const listaArquivos = document.querySelector('.lista-arquivos');

const nomesTipo = {
    imagem: 'Imagem',
    pdf: 'PDF'
};

const nomesStatus = {
    pendente: 'Pendente',
    aprovado: 'Aprovado',
    ajustar: 'Ajustar'
};

async function carregarRevisao() {
    const resposta = await fetch(`/api/revisao`);
    const dados = await resposta.json();

    projetoTitulo.textContent = dados.nome;

    let primeiroCard = null;

    for (const arquivo of dados.arquivos) {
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
        listaArquivos.append(card);

        if (!primeiroCard) {
            primeiroCard = card;
        }
    }

    if (primeiroCard) {
        primeiroCard.click();
    }
}

carregarRevisao();