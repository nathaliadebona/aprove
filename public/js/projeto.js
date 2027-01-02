const titulo = document.getElementById('projeto-titulo');
const copiarBtn = document.getElementById('copiar-btn');
const adicionarBtn = document.getElementById('adicionar-btn');
const quadro = document.getElementById('quadro');
const campoNovoArquivo = document.getElementById('arquivo-novo');
const removerBtn = document.getElementById('remover-btn');
const trocarBtn = document.getElementById('trocar-btn');
const campoTrocaArquivo = document.getElementById('arquivo-troca');
const removerProjetoBtn = document.getElementById('remover-projeto-btn');
const editarBtn = document.getElementById('editar-btn');
const fecharModalBtn = document.getElementById('fechar-editar-btn');
const editarModal = document.getElementById('editar-modal');
const campoNome = document.getElementById('editar-nome');
const campoCliente = document.getElementById('editar-cliente');
const campoSenha = document.getElementById('editar-senha');
const campoCapa = document.getElementById('editar-capa');
const editarForm = document.getElementById('editar-form');
const mensagemErro = document.getElementById('editar-erro');
const notaModal = document.getElementById('nota-modal');
const notaTitulo = document.getElementById('nota-titulo');
const notaAlerta = document.getElementById('nota-alerta');
const notaMudancas = document.getElementById('nota-mudancas');
const notaCancelarBtn = document.getElementById('nota-cancelar');
const notaEscolherBtn = document.getElementById('nota-escolher');
const verSenhaBtn = document.getElementById('ver-senha-editar');

const menu = document.querySelector('.menu');

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

let cardSelecionado = null;
let arquivoSelecionado = null;
let projetoSelecionado = null;
let paginaAberta = null;

async function carregarProjeto() {
    const resposta = await fetch(`/api/projetos/${id}`);
    const projeto = await resposta.json();

    projetoSelecionado = projeto;

    titulo.textContent = projeto.nome;

    const projetoStatus = document.getElementById('selo-projeto');
    projetoStatus.classList.remove('status-ajuste', 'status-aprovado');
    projetoStatus.textContent = selosStatus[projeto.status];

    if (corStatus[projeto.status]) {
        projetoStatus.classList.add(corStatus[projeto.status]);
    }

    copiarBtn.addEventListener('click', () => {
        const enderecoCliente = `${window.location.origin}/entrada.html?link=${projeto.link}`;
        navigator.clipboard.writeText(enderecoCliente);

        mostrarAviso(t('projeto.link-copiado'));
    });
}

function mostrarArquivo(arquivo, card, paginaNumero) {
    resetarZoom();
    arquivoSelecionado = arquivo;
    paginaAberta = paginaNumero;

    quadro.textContent = '';

    const imagemArea = document.createElement('div');
    imagemArea.className = 'imagem-area';
    quadro.append(imagemArea);

    if (arquivo.tipo === 'imagem') {
        const imagem = document.createElement('img');
        imagem.src = `/api/arquivos/${arquivo.id}/conteudo`;
        imagem.alt = arquivo.nome;

        imagemArea.append(imagem);
    } else {
        mostrarPDF(`/api/arquivos/${arquivo.id}/conteudo`, paginaNumero, imagemArea);
    }

    carregarComentarios(arquivo.id);
    mostrarNota(arquivo);

    if (cardSelecionado) {
        cardSelecionado.classList.remove('selecionado');
    }
    card.classList.add('selecionado');
    cardSelecionado = card;
}

async function carregarArquivos() {
    const resposta = await fetch(`/api/projetos/${id}/arquivos`);
    const arquivos = await resposta.json();

    let primeiroCard = null;

    for (const arquivo of arquivos) {
        let totalPaginas = 1;

        if (arquivo.tipo === 'pdf') {
            const documento = await abrirPDF(`/api/arquivos/${arquivo.id}/conteudo`);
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

            card.addEventListener('click', () => {
                mostrarArquivo(arquivo, card, paginaNumero);
            });

            if (!primeiroCard) {
                primeiroCard = card;
            }

            adicionarBtn.before(card);
        }
    }

    if (primeiroCard) {
        primeiroCard.click();
    }
}

async function carregarComentarios(arquivoId) {
    const resposta = await fetch(`/api/arquivos/${arquivoId}/comentarios`);
    const comentarios = await resposta.json();

    const daPagina = comentarios.filter((comentario) => (comentario.pagina || 1) === paginaAberta);

    const comentariosLista = document.getElementById('lista-comentarios');
    comentariosLista.innerHTML = '';

    for (const [indice, comentario] of daPagina.entries()) {
        const comentarioCard = document.createElement('article');
        comentarioCard.className = 'comentario-card';

        const comentarioAutor = document.createElement('h3');
        comentarioAutor.className = 'comentario-autor';
        comentarioAutor.textContent = `${indice + 1} · ${comentario.autor}`;

        const comentarioTexto = document.createElement('p');
        comentarioTexto.className = 'comentario-texto';
        comentarioTexto.textContent = comentario.texto;

        const responderBtn = document.createElement('button');
        responderBtn.className = 'responder-btn';

        if (comentario.resposta) {
            responderBtn.textContent = t('resposta.editar');
        } else {
            responderBtn.textContent = t('resposta.responder');
        }

        responderBtn.addEventListener('click', () => {
            const respostaCampo = document.createElement('textarea');
            respostaCampo.className = 'resposta-campo';

            if (comentario.resposta) {
                respostaCampo.value = comentario.resposta;
            }

            comentarioCard.appendChild(respostaCampo);

            responderBtn.hidden = true;

            const respostaAcoes = document.createElement('div');
            respostaAcoes.className = 'resposta-acoes';
            comentarioCard.appendChild(respostaAcoes);

            const cancelarRespostaBtn = document.createElement('button');
            cancelarRespostaBtn.className = 'cancelar-resposta-btn';
            cancelarRespostaBtn.textContent = t('nota.cancelar.btn');
            respostaAcoes.appendChild(cancelarRespostaBtn);

            const enviarRespostaBtn = document.createElement('button');
            enviarRespostaBtn.className = 'enviar-resposta-btn';
            enviarRespostaBtn.textContent = t('revisao.enviar.btn');
            respostaAcoes.appendChild(enviarRespostaBtn);

            enviarRespostaBtn.addEventListener('click', async () => {
                const resposta = await fetch(`/api/comentarios/${comentario.id}/resposta`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ texto: respostaCampo.value })
                });

                if (resposta.ok) {
                    document.querySelectorAll('.ponto-comentario, .area-comentario').forEach((ponto) => ponto.remove());

                    carregarComentarios(arquivoId);
                } else {
                    const dadosErro = await resposta.json();
                    mostrarAviso(t(dadosErro.mensagem));
                }  
            });

            cancelarRespostaBtn.addEventListener('click', () => {
                respostaCampo.remove();
                respostaAcoes.remove();
                responderBtn.hidden = false;
            });
        });

        const ponto = document.createElement('button');
        ponto.className = 'ponto-comentario';
        ponto.style.left = `${comentario.x}%`;
        ponto.style.top = `${comentario.y}%`;
        ponto.textContent = indice + 1;

        const imagemArea = document.querySelector('.imagem-area');
        
        comentariosLista.appendChild(comentarioCard);
        comentarioCard.appendChild(comentarioAutor);
        comentarioCard.appendChild(comentarioTexto);

        if (comentario.resposta) {
            const respostaCard = document.createElement('div');
            respostaCard.className = 'resposta-card';
            comentarioCard.appendChild(respostaCard);

            const respostaTitulo = document.createElement('p');
            respostaTitulo.className = 'resposta-titulo';
            respostaTitulo.textContent = t('resposta.titulo');

            const respostaTexto = document.createElement('p');
            respostaTexto.className = 'resposta-texto';
            respostaTexto.textContent = comentario.resposta;

            respostaCard.append(respostaTitulo, respostaTexto);
        }

        comentarioCard.appendChild(responderBtn);
        
        if (imagemArea) {
            if (comentario.largura) {
                const marcacao = document.createElement('div');
                marcacao.className = 'area-comentario';
                marcacao.style.left = `${comentario.x}%`;
                marcacao.style.top = `${comentario.y}%`;
                marcacao.style.width = `${comentario.largura}%`;
                marcacao.style.height = `${comentario.altura}%`;
                imagemArea.append(marcacao);
            }

            imagemArea.append(ponto);
        }
    }
}

adicionarBtn.addEventListener('click', () => {
    campoNovoArquivo.click();
});

campoNovoArquivo.addEventListener('change', async () => {
    const dados = new FormData();
    for (const arquivo of campoNovoArquivo.files) {
        dados.append('arquivos', arquivo);
    }

    const resposta = await fetch(`/api/projetos/${id}/arquivos`, {
        method: 'POST',
        body: dados
    });

    if (resposta.ok) {
        window.location.reload();
    } else {
        const dadosErro = await resposta.json();
        mostrarAviso(t(dadosErro.mensagem));
        campoNovoArquivo.value = '';
    }
});

removerBtn.addEventListener('click', async () => {
    if (!arquivoSelecionado) {
        return;
    }

    const confirmou = await confirmar(`${t('projeto.confirmar.arquivo')} "${arquivoSelecionado.nome}"?`);
    if (!confirmou) {
        return;
    }

    await fetch(`/api/arquivos/${arquivoSelecionado.id}`, {
        method: 'DELETE'
    });

    window.location.reload();
});

removerProjetoBtn.addEventListener('click', async () => {
    if (!projetoSelecionado) {
        return;
    }

    const confirmou = await confirmar(`${t('projeto.remover.btn')} "${projetoSelecionado.nome}"? ${t('projeto.confirmar.projeto-aviso')}`);
    if (!confirmou) {
        return;
    }

    const resposta = await fetch(`/api/projetos/${projetoSelecionado.id}`, {
        method: 'DELETE'
    });

    if (resposta.ok) {
        window.location.href = '/dashboard.html';
    }
});

editarBtn.addEventListener('click', () => {
    if (!projetoSelecionado) {
        return;
    }

    campoNome.value = projetoSelecionado.nome;
    campoCliente.value = projetoSelecionado.cliente;
    editarModal.showModal();

    menu.open = false;
});

fecharModalBtn.addEventListener('click', () => {
    editarModal.close();
});

editarModal.addEventListener('close', () => {
    editarForm.reset();

    campoSenha.type = 'password';
    verSenhaBtn.textContent = t('mostrar-senha.btn');
    verSenhaBtn.setAttribute('aria-label', t('login.ver-senha.aria'));
    
    mensagemErro.textContent = '';
});

editarForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mensagemErro.textContent = '';

    const dados = {
        nome: campoNome.value,
        cliente: campoCliente.value
    };

    if (campoSenha.value) {
        dados.senha = campoSenha.value;
    }

    const resposta = await fetch(`/api/projetos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
    });

    if (resposta.ok) {
        if (campoCapa.files[0]) {
            const pacote = new FormData();
            pacote.append('capa', campoCapa.files[0]);

            const respostaCapa = await fetch(`/api/projetos/${id}/capa`, {
                method: 'PUT',
                body: pacote
            });

            if (!respostaCapa.ok) {
                const dadosErro = await respostaCapa.json();
                mensagemErro.textContent = t(dadosErro.mensagem);
                return;
            }
        }

        window.location.reload();
    } else {
        const dadosErro = await resposta.json();
        mensagemErro.textContent = t(dadosErro.mensagem);
    }
});

document.addEventListener('click', (evento) => {
    if (!menu.contains(evento.target)) {
        menu.open = false;
    }
});

trocarBtn.addEventListener('click', () => {
    notaModal.showModal();
});

notaCancelarBtn.addEventListener('click', () => {
    notaModal.close();
});

notaModal.addEventListener('close', () => {
    notaMudancas.value = '';
});

notaEscolherBtn.addEventListener('click', () => {
    campoTrocaArquivo.click();
});

campoTrocaArquivo.addEventListener('change', async () => {
    const arquivoNovo = campoTrocaArquivo.files[0];
    if (!arquivoNovo) return;

    const dados = new FormData();
    dados.append('arquivo', arquivoNovo);

    dados.append('nota', notaMudancas.value);

    const resposta = await fetch(`/api/arquivos/${arquivoSelecionado.id}/conteudo`, {
        method: 'PUT',
        body: dados
    });

    if (resposta.ok) {
        window.location.reload();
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

carregarProjeto();
carregarArquivos();