const projetoTitulo = document.getElementById('projeto-titulo');
const aprovarBtn = document.getElementById('aprovar-btn');
const ajusteBtn = document.getElementById('ajuste-btn');
const projetoStatus = document.getElementById('projeto-status');
const aprovarTudoBtn = document.getElementById('aprovar-tudo-btn');
const comentariosLista = document.getElementById('comentarios-lista');
const comentarioForm = document.getElementById('comentario-form');
const comentarioTexto = document.getElementById('comentario-texto');
const cancelarBtn = document.getElementById('comentario-cancelar');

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

const selosStatus = {
    ajuste: 'Precisa de ajuste',
    aguardando: 'Aguardando cliente',
    aprovado: 'Aprovado'
};

const corStatus = {
    ajuste: 'status-ajuste',
    aguardando: '',
    aprovado: 'status-aprovado'
};

let cardSelecionado = null;
let arquivoSelecionado = null;
let posicaoNova = null;

async function carregarRevisao() {
    const resposta = await fetch(`/api/revisao`);
    const dados = await resposta.json();

    projetoTitulo.textContent = dados.nome;
    mostrarStatusProjeto(dados.status);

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
    
    mostrarStatusProjeto(dados.status);
}

function mostrarArquivo(arquivo, card) {
    arquivoSelecionado = arquivo;
    quadro.textContent = '';
    fecharFormulario();

    if (arquivo.tipo === 'imagem') {
        const imagemArea = document.createElement('div');
        imagemArea.className = 'imagem-area';

        const imagem = document.createElement('img');
        imagem.src = `/api/revisao/arquivos/${arquivo.id}/conteudo`;
        imagem.alt = arquivo.nome;

        quadro.append(imagemArea);
        imagemArea.append(imagem);

        imagemArea.addEventListener('click', (evento) => {
            if (evento.target.closest('.ponto-comentario')) {
                return;
            }

            const retangulo = imagemArea.getBoundingClientRect();
            const x = (evento.clientX - retangulo.left) / retangulo.width * 100;
            const y = (evento.clientY - retangulo.top) / retangulo.height * 100;
        
            posicaoNova = { x: x, y: y };
            comentarioForm.hidden = false;
            comentarioTexto.focus();
        });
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

    carregarComentarios(arquivo);
    mostrarNota(arquivo);
}

async function mudarStatus(novoStatus) {
    if (!arquivoSelecionado) {
        return;
    }

    const resposta = await fetch(`/api/revisao/arquivos/${arquivoSelecionado.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus })
    });

    if (resposta.ok) {
        arquivoSelecionado.status = novoStatus;
        cardSelecionado.querySelector('.projeto-status').textContent = nomesStatus[novoStatus];
        atualizarStatusProjeto();
    } else {
        const erro = await resposta.json();
        mostrarAviso(erro.mensagem);
    }
}

function mostrarStatusProjeto(status) {
    projetoStatus.classList.remove('status-ajuste', 'status-aprovado');
    projetoStatus.textContent = selosStatus[status];

    if (corStatus[status]) {
        projetoStatus.classList.add(corStatus[status]);
    }
}

async function atualizarStatusProjeto() {
    const resposta = await fetch('/api/revisao');
    const dados = await resposta.json();

    mostrarStatusProjeto(dados.status);
}

async function carregarComentarios(arquivo) {
    const resposta = await fetch(`/api/revisao/arquivos/${arquivo.id}/comentarios`);
    const comentarios = await resposta.json();

    const antigos = comentariosLista.querySelectorAll('.comentario-card');

    for (const antigo of antigos) {
        antigo.remove();
    }

    const pontosAntigos = quadro.querySelectorAll('.ponto-comentario');

    for (const pontoAntigo of pontosAntigos) {
        pontoAntigo.remove();
    }

    comentarios.forEach((comentario, indice) => {
        const card = document.createElement('article');
        card.className = 'comentario-card';

        const autor = document.createElement('h3');
        autor.className = 'comentario-autor';
        autor.textContent = `${indice + 1} · ${comentario.autor}`;

        const texto = document.createElement('p');
        texto.className = 'comentario-texto';
        texto.textContent = comentario.texto;

        card.append(autor, texto);
        comentariosLista.append(card);
    });

    const area = quadro.querySelector('.imagem-area');

    if (!area) {
        return;
    }

    comentarios.forEach((comentario, indice) => {
        const ponto = document.createElement('button');
        ponto.className = 'ponto-comentario';
        ponto.type = 'button';
        ponto.textContent = indice + 1;
        ponto.style.left = `${comentario.x}%`;
        ponto.style.top = `${comentario.y}%`;

        area.append(ponto);
    });
}

function fecharFormulario() {
    posicaoNova = null;
    comentarioTexto.value = '';
    comentarioForm.hidden = true;
}

function mostrarNota(arquivo) {
    const antigos = comentariosLista.querySelectorAll('.nota-card');

    for (const antigo of antigos) {
        antigo.remove();
    }

    if (!arquivo.nota) {
        return;
    }

    const notaCard = document.createElement('article');
    notaCard.className = 'nota-card';

    const tituloNota = document.createElement('h3');
    tituloNota.className = 'titulo-nota';
    tituloNota.textContent = 'O que mudou';

    const notaTexto = document.createElement('p');
    notaTexto.className = 'nota-texto';
    notaTexto.textContent = arquivo.nota;

    notaCard.append(tituloNota, notaTexto);
    comentariosLista.querySelector('h2').after(notaCard);
}

aprovarBtn.addEventListener('click', () => {
    mudarStatus('aprovado');
});

ajusteBtn.addEventListener('click', () => {
    mudarStatus('ajustar');
});

aprovarTudoBtn.addEventListener('click', async () => {
    const resposta = await fetch('/api/revisao/status', {
        method: 'PUT'
    });
    
    if (resposta.ok) {
        window.location.reload();
    } else {
        const erro = await resposta.json();
        mostrarAviso(erro.mensagem);
    }
});

cancelarBtn.addEventListener('click', () => {
    fecharFormulario();
});

comentarioForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    if (!posicaoNova) {
        return;
    }

    const resposta = await fetch(`/api/revisao/arquivos/${arquivoSelecionado.id}/comentarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: comentarioTexto.value, x: posicaoNova.x, y: posicaoNova.y })
    });
        
    if (resposta.ok) {
        fecharFormulario();
        carregarComentarios(arquivoSelecionado);
    } else {
        const erro = await resposta.json();
        mostrarAviso(erro.mensagem);
    }

});

carregarRevisao();