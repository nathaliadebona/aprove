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
const marcarBtn = document.querySelector('#marcar-btn');

let cardSelecionado = null;
let arquivoSelecionado = null;
let posicaoNova = null;
let paginaAberta = null;
let totalArquivoAberto = null;
let inicio = null;

async function carregarRevisao() {
    const resposta = await fetch(`/api/revisao`);
    const dados = await resposta.json();

    projetoTitulo.textContent = dados.nome;
    mostrarStatusProjeto(dados.status);

    let primeiroCard = null;

    for (const arquivo of dados.arquivos) {
        let totalPaginas = 1;

        if (arquivo.tipo === 'pdf') {
            const documento = await abrirPDF(`/api/revisao/arquivos/${arquivo.id}/conteudo`);
            totalPaginas = documento.numPages;
        }

        for (let paginaNumero = 1; paginaNumero <= totalPaginas; paginaNumero++) {
            const card = document.createElement('button');
            card.className = 'arquivo-card';

            const nome = document.createElement('strong');
            nome.className = 'arquivo-nome';
            nome.textContent = arquivo.nome;

            if (arquivo.tipo === 'pdf') {
                nome.textContent = `${arquivo.nome} · ${t('projeto.arquivo-pagina')} ${paginaNumero}`
            }

            const tipo = document.createElement('span');
            tipo.className = 'arquivo-tipo';
            tipo.textContent = nomesTipo[arquivo.tipo];

            const status = document.createElement('span');
            status.className = 'projeto-status';

            let statusDoCard = arquivo.status;

            if (arquivo.tipo === 'pdf') {
                const paginaSalva = arquivo.paginas.find((item) => item.pagina === paginaNumero);

                if (paginaSalva) {
                    statusDoCard = paginaSalva.status;
                }
            }

            status.textContent = nomesStatus[statusDoCard];

            card.append(nome, tipo, status);
            listaArquivos.append(card);

            card.addEventListener('click', () => {
                mostrarArquivo(arquivo, card, paginaNumero, totalPaginas);
            });

            if (!primeiroCard) {
                primeiroCard = card;
            }
        }
    }

    if (primeiroCard) {
        primeiroCard.click();
    }
    
    mostrarStatusProjeto(dados.status);
}

function mostrarArquivo(arquivo, card, paginaNumero, totalPaginas) {
    resetarZoom();
    arquivoSelecionado = arquivo;
    paginaAberta = paginaNumero;
    totalArquivoAberto = totalPaginas;
    quadro.textContent = '';
    fecharFormulario();

    const imagemArea = document.createElement('div');
    imagemArea.className = 'imagem-area';
    quadro.append(imagemArea);

    if (arquivo.tipo === 'imagem') {
        const imagem = document.createElement('img');
        imagem.src = `/api/revisao/arquivos/${arquivo.id}/conteudo`;
        imagem.alt = arquivo.nome;

        imagemArea.append(imagem);
    } else {
        mostrarPDF(`/api/revisao/arquivos/${arquivo.id}/conteudo`, paginaNumero, imagemArea);
    }

    let previa = null;

    function calcularArea(evento) {
        const retangulo = imagemArea.getBoundingClientRect();
        const emPorcentagem = (valor, tamanho) => Math.min(Math.max(valor / tamanho * 100, 0), 100);

        const x1 = emPorcentagem(inicio.x - retangulo.left, retangulo.width);
        const y1 = emPorcentagem(inicio.y - retangulo.top, retangulo.height);
        const x2 = emPorcentagem(evento.clientX - retangulo.left, retangulo.width);
        const y2 = emPorcentagem(evento.clientY - retangulo.top, retangulo.height);

        const largura = Math.abs(x2 - x1);
        const altura = Math.abs(y2 - y1);

        if (largura < 1 || altura < 1) {
            return { x: x2, y: y2 };
        }

        return { x: Math.min(x1, x2), y: Math.min(y1, y2), largura: largura, altura: altura };
    }

    imagemArea.addEventListener('pointerdown', (evento) => {
        if (evento.target.closest('.ponto-comentario')) {
            return;
        }

        evento.preventDefault();
        imagemArea.setPointerCapture(evento.pointerId);
        inicio = { x: evento.clientX, y: evento.clientY };

        imagemArea.querySelector('.previa')?.remove();
        previa = document.createElement('div');
        previa.className = 'area-comentario previa';
        imagemArea.append(previa);
    });

    imagemArea.addEventListener('pointermove', (evento) => {
        if (!inicio) {
            return;
        }

        const area = calcularArea(evento);
        previa.style.left = `${area.x}%`;
        previa.style.top = `${area.y}%`;
        previa.style.width = `${area.largura || 0}%`;
        previa.style.height = `${area.altura || 0}%`;
    });

    imagemArea.addEventListener('pointerup', (evento) => {
        if (!inicio) {
            return;
        }

        posicaoNova = calcularArea(evento);
        inicio = null;

        if (!posicaoNova.largura) {
            previa.remove();
        }

        comentarioForm.hidden = false;
        comentarioTexto.focus();
    });

    imagemArea.addEventListener('pointercancel', () => {
        inicio = null;
        previa?.remove();
    });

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
        body: JSON.stringify({ status: novoStatus, pagina: paginaAberta, totalPaginas: totalArquivoAberto })
    });

    if (resposta.ok) {
        arquivoSelecionado.status = novoStatus;
        cardSelecionado.querySelector('.projeto-status').textContent = nomesStatus[novoStatus];
        atualizarStatusProjeto();
    } else {
        const erro = await resposta.json();
        mostrarAviso(t(erro.mensagem));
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

    const daPagina = comentarios.filter((comentario) => (comentario.pagina || 1) === paginaAberta);

    const antigos = comentariosLista.querySelectorAll('.comentario-card');

    for (const antigo of antigos) {
        antigo.remove();
    }

    const pontosAntigos = quadro.querySelectorAll('.ponto-comentario, .area-comentario');

    for (const pontoAntigo of pontosAntigos) {
        pontoAntigo.remove();
    }

    daPagina.forEach((comentario, indice) => {
        const card = document.createElement('article');
        card.className = 'comentario-card';

        const autor = document.createElement('h3');
        autor.className = 'comentario-autor';
        autor.textContent = `${indice + 1} · ${comentario.autor}`;

        const texto = document.createElement('p');
        texto.className = 'comentario-texto';
        texto.textContent = comentario.texto;

        card.append(autor, texto);

        if (comentario.resposta) {
            const respostaCard = document.createElement('div');
            respostaCard.className = 'resposta-card';
            card.appendChild(respostaCard);

            const respostaTitulo = document.createElement('p');
            respostaTitulo.className = 'resposta-titulo';
            respostaTitulo.textContent = t('resposta.titulo');

            const respostaTexto = document.createElement('p');
            respostaTexto.className = 'resposta-texto';
            respostaTexto.textContent = comentario.resposta;

            respostaCard.append(respostaTitulo, respostaTexto);
        }

        if (comentario.meu) {
            const comentarioAcoes = document.createElement('div');
            comentarioAcoes.className = 'comentario-acoes';
            card.append(comentarioAcoes);

            const editarBtn = document.createElement('button');
            editarBtn.type = 'button';
            editarBtn.className = 'editar-comentario-btn';
            editarBtn.textContent = t('revisao.editar-comentario');
            comentarioAcoes.append(editarBtn);

            editarBtn.addEventListener('click', () => {
                const respostaCampo = document.createElement('textarea');
                respostaCampo.className = 'resposta-campo';
                respostaCampo.value = comentario.texto;
                texto.after(respostaCampo);
                texto.hidden = true;

                const respostaAcoes = document.createElement('div');
                respostaAcoes.className = 'resposta-acoes';
                respostaCampo.after(respostaAcoes);

                const cancelarRespostaBtn = document.createElement('button');
                cancelarRespostaBtn.type = 'button';
                cancelarRespostaBtn.className = 'cancelar-resposta-btn';
                cancelarRespostaBtn.textContent = t('nota.cancelar.btn');
                respostaAcoes.appendChild(cancelarRespostaBtn);

                const enviarRespostaBtn = document.createElement('button');
                enviarRespostaBtn.type = 'button';
                enviarRespostaBtn.className = 'enviar-resposta-btn';
                enviarRespostaBtn.textContent = t('revisao.enviar.btn');
                respostaAcoes.appendChild(enviarRespostaBtn);

                cancelarRespostaBtn.addEventListener('click', () => {
                    respostaCampo.remove();
                    respostaAcoes.remove();
                    texto.hidden = false;
                    editarBtn.hidden = false;
                });

                enviarRespostaBtn.addEventListener('click', async () => {
                    const resposta = await fetch(`/api/revisao/comentarios/${comentario.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ texto: respostaCampo.value })
                    });

                    if (resposta.ok) {
                        carregarComentarios(arquivoSelecionado);
                    } else {
                        const dadosErro = await resposta.json();
                        mostrarAviso(t(dadosErro.mensagem));
                    }  
                });

                editarBtn.hidden = true;
            });
            
            const removerBtn = document.createElement('button');
            removerBtn.type = 'button';
            removerBtn.className = 'remover-comentario-btn';
            removerBtn.textContent = t('confirmar.remover.btn');
            comentarioAcoes.append(removerBtn);

            removerBtn.addEventListener('click', async () => {
                const resposta = await fetch(`/api/revisao/comentarios/${comentario.id}`, {
                    method: 'DELETE'
                });

                if (resposta.ok) {
                    carregarComentarios(arquivoSelecionado);
                } else {
                    const erro = await resposta.json();
                    mostrarAviso(t(erro.mensagem));
                }
            });
        }

        comentariosLista.append(card);
    });

    const area = quadro.querySelector('.imagem-area');

    if (!area) {
        return;
    }

    daPagina.forEach((comentario, indice) => {
        const ponto = document.createElement('button');
        ponto.className = 'ponto-comentario';
        ponto.type = 'button';
        ponto.textContent = indice + 1;
        ponto.style.left = `${comentario.x}%`;
        ponto.style.top = `${comentario.y}%`;

        if (comentario.largura) {
            const marcacao = document.createElement('div');
            marcacao.className = 'area-comentario';
            marcacao.style.left = `${comentario.x}%`;
            marcacao.style.top = `${comentario.y}%`;
            marcacao.style.width = `${comentario.largura}%`;
            marcacao.style.height = `${comentario.altura}%`;
            area.append(marcacao);
        }

        area.append(ponto);
    });
}

function fecharFormulario() {
    posicaoNova = null;
    quadro.querySelector('.previa')?.remove();
    comentarioTexto.value = '';
    comentarioForm.hidden = true;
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
        mostrarAviso(t(erro.mensagem));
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
        body: JSON.stringify({ texto: comentarioTexto.value, x: posicaoNova.x, y: posicaoNova.y, pagina: paginaAberta, largura: posicaoNova.largura, altura: posicaoNova.altura })
    });
        
    if (resposta.ok) {
        fecharFormulario();
        carregarComentarios(arquivoSelecionado);
    } else {
        const erro = await resposta.json();
        mostrarAviso(t(erro.mensagem));
    }

});

marcarBtn.addEventListener('click', () => {
    const ligado = marcarBtn.getAttribute('aria-pressed') === 'true';

    marcarBtn.setAttribute('aria-pressed', !ligado);
    quadro.classList.toggle('marcando', !ligado);
});

carregarRevisao();