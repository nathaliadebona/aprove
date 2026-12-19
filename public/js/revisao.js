const projetoTitulo = document.getElementById('projeto-titulo');
const listaArquivos = document.querySelector('.lista-arquivos');
const quadro = document.querySelector('.arquivo-quadro');

const nomesTipo = {
    imagem: 'Imagem',
    pdf: 'PDF'
};

const nomesStatus = {
    pendente: 'Pendente',
    aprovado: 'Aprovado',
    ajustar: 'Ajustar'
};

let cardSelecionado = null;
let arquivoSelecionado = null;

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

        card.addEventListener('click', () => {
            mostrarArquivo(arquivo, card);
        });

        if (!primeiroCard) {
            primeiroCard = card;
        }
    }

    if (primeiroCard) {
        primeiroCard.click();
    }
}

function mostrarArquivo(arquivo, card) {
    arquivoSelecionado = arquivo;
    quadro.textContent = '';

    if (arquivo.tipo === 'imagem') {
        const imagem = document.createElement('img');
        imagem.src = `/api/revisao/arquivos/${arquivo.id}/conteudo`;
        imagem.alt = arquivo.nome;
        quadro.append(imagem);
    } else {
        const pdf = document.createElement('iframe');
        pdf.src = `/api/revisao/arquivos/${arquivo.id}/conteudo`;
        quadro.append(pdf);
    }

    if (cardSelecionado) {
        cardSelecionado.classList.remove('selecionado');
    }

    card.classList.add('selecionado');
    cardSelecionado = card;
}

carregarRevisao();