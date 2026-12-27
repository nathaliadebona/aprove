const novoProjetoBtn = document.getElementById('novo-projeto-btn');
const projetoModal = document.getElementById('projeto-modal');
const fecharModalBtn = document.getElementById('fechar-btn');
const arquivosTexto = document.getElementById('arquivos-escolhidos');
const campoArquivo = document.getElementById('arquivo');
const sairBtn = document.getElementById('sair-btn');
const projetoForm = document.getElementById('projeto-form');
const campoProjeto = document.getElementById('projeto');
const campoCliente = document.getElementById('cliente');
const campoSenha = document.getElementById('senha');
const listaProjetos = document.querySelector('.projetos-cards');
const campoBusca = document.getElementById('busca');
const campoOrdem = document.getElementById('ordem');
const verSenhaBtn = document.getElementById('ver-senha-criar');
const mensagemErro = document.getElementById('criar-erro');
const trocarSenhaBtn = document.getElementById('trocar-senha-btn');
const trocarSenhaModal = document.getElementById('trocar-senha-modal');
const fecharSenhaBtn = document.getElementById('fechar-senha-btn');
const campoSenhaAtual = document.getElementById('senha-atual');
const verSenhaAtualBtn = document.getElementById('ver-senha-atual');
const campoNovaSenha = document.getElementById('nova-senha');
const verNovaSenhaBtn = document.getElementById('ver-nova-senha');
const campoConfirmarSenha = document.getElementById('confirmar-nova-senha');
const verConfirmarSenhaBtn = document.getElementById('ver-confirmar-senha');
const senhaForm = document.getElementById('senha-form');
const mensagemErroSenha = document.getElementById('mensagem-erro-senha');

const menu = document.querySelector('.menu');

let todosProjetos = [];

function alternarSenha(campo, botao) {
    if (campo.type === 'password') {
        campo.type = 'text';
        botao.textContent = t('ocultar-senha.btn');
        botao.setAttribute('aria-label', t('login.ocultar-senha.aria'));
    } else {
        campo.type = 'password';
        botao.textContent = t('mostrar-senha.btn');
        botao.setAttribute('aria-label', t('login.ver-senha.aria'));
    }
}

async function carregarProjetos() {
    const resposta = await fetch('/api/projetos');
    todosProjetos = await resposta.json();

    atualizarLista();
}

function mostrarProjetos(lista) {
    listaProjetos.textContent = '';

    if (lista.length === 0) {
        const listaVazia = document.createElement('p');
        listaVazia.className = 'lista-vazia';

        if (todosProjetos.length === 0) {
            listaVazia.textContent = t('dashboard.vazio.sem-projetos');
        } else {
            listaVazia.textContent = t('dashboard.vazio.sem-resultado');
        }

        listaProjetos.append(listaVazia);
        return;
    }

    for (const projeto of lista) {
        const card = document.createElement('a');
        card.className = 'projeto-card';
        card.href = `projeto.html?id=${projeto.id}`;

        const miniatura = document.createElement('div');
        miniatura.className = 'miniatura';

        if (projeto.capa) {
            const capaImg = document.createElement('img');
            capaImg.src = `/api/projetos/${projeto.id}/capa`;
            capaImg.alt = projeto.nome;
            miniatura.append(capaImg);
        } else if (projeto.capa_id) {
            const capaImg = document.createElement('img');
            capaImg.src = `/api/arquivos/${projeto.capa_id}/conteudo`;
            capaImg.alt = projeto.nome;
            miniatura.append(capaImg);
        }

        const nome = document.createElement('h3');
        nome.className = 'projeto-nome';
        nome.textContent = projeto.nome;

        const cliente = document.createElement('p');
        cliente.className = 'cliente-nome';
        cliente.textContent = `${t('dashboard.cliente')}: ${projeto.cliente}`;

        const status = document.createElement('span');
        status.className = 'projeto-status';
        status.textContent = selosStatus[projeto.status];

        if (corStatus[projeto.status]) {
            status.classList.add(corStatus[projeto.status]);
        }

        card.append(miniatura, nome, cliente, status);
        listaProjetos.append(card);
    }
}

function atualizarLista() {
    const texto = campoBusca.value.toLowerCase();

    const filtrados = todosProjetos.filter((projeto) => {
        return projeto.nome.toLowerCase().includes(texto) || projeto.cliente.toLowerCase().includes(texto);
    });

    if (campoOrdem.value === 'recentes') {
        filtrados.sort((a, b) => b.id - a.id);
    }

    if (campoOrdem.value === 'antigos') {
        filtrados.sort((a, b) => a.id - b.id);
    }

    if (campoOrdem.value === 'nome') {
        filtrados.sort((a, b) => a.nome.localeCompare(b.nome));
    }

    mostrarProjetos(filtrados);
}

novoProjetoBtn.addEventListener('click', () => {
    projetoModal.showModal();
});

fecharModalBtn.addEventListener('click', () => {
    projetoModal.close();
    mensagemErro.textContent = '';
});

campoArquivo.addEventListener('change', () => {
    const arquivos = Array.from(campoArquivo.files);
    const nomes = arquivos.map((arquivo) => arquivo.name);
    arquivosTexto.textContent = nomes.join(', ');
});

sairBtn.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login.html';
});

projetoForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mensagemErro.textContent = '';

    const resposta = await fetch('/api/projetos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nome: campoProjeto.value,
            cliente: campoCliente.value,
            senha: campoSenha.value
        })
    });

    if (resposta.ok) {
        const projetoCriado = await resposta.json();

        const dados = new FormData();
        for (const arquivo of campoArquivo.files) {
            dados.append('arquivos', arquivo);
        }

        const resp = await fetch(`/api/projetos/${projetoCriado.id}/arquivos`, {
            method: 'POST',
            body: dados
        });

        if (!resp.ok) {
            const erroArquivo = await resp.json();

            mostrarAviso(t(erroArquivo.mensagem));
        }

        projetoModal.close();
        carregarProjetos();
    } else {
        const dadosErro = await resposta.json();
        mensagemErro.textContent = t(dadosErro.mensagem);
    }
});

projetoModal.addEventListener('close', () => {
    projetoForm.reset();

    campoSenha.type = 'password';
    verSenhaBtn.textContent = t('mostrar-senha.btn');
    verSenhaBtn.setAttribute('aria-label', t('login.ver-senha.aria'));

    arquivosTexto.textContent = t('novo-projeto.arquivo.escolher');
});

campoBusca.addEventListener('input', () => {
    atualizarLista();
});

campoOrdem.addEventListener('change', () => {
    atualizarLista();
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

trocarSenhaBtn.addEventListener('click', () => {
    trocarSenhaModal.showModal();

    menu.open = false;
});

fecharSenhaBtn.addEventListener('click', () => {
    trocarSenhaModal.close();
});

document.addEventListener('click', (evento) => {
    if (!menu.contains(evento.target)) {
        menu.open = false;
    }
});

trocarSenhaModal.addEventListener('close', () => {
    senhaForm.reset();
    mensagemErroSenha.textContent = '';

    if (campoSenhaAtual.type === 'text') {
        alternarSenha(campoSenhaAtual, verSenhaAtualBtn);
    }

    if (campoNovaSenha.type === 'text') {
        alternarSenha(campoNovaSenha, verNovaSenhaBtn);
    }

    if (campoConfirmarSenha.type === 'text') {
        alternarSenha(campoConfirmarSenha, verConfirmarSenhaBtn);
    }
});

verSenhaAtualBtn.addEventListener('click', () => {
    alternarSenha(campoSenhaAtual, verSenhaAtualBtn);
});

verNovaSenhaBtn.addEventListener('click', () => {
    alternarSenha(campoNovaSenha, verNovaSenhaBtn);
});

verConfirmarSenhaBtn.addEventListener('click', () => {
    alternarSenha(campoConfirmarSenha, verConfirmarSenhaBtn);
});

senhaForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mensagemErroSenha.textContent = '';

    const resposta = await fetch('/api/usuarios/senha', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            senhaAtual: campoSenhaAtual.value,
            novaSenha: campoNovaSenha.value,
            confirmarSenha: campoConfirmarSenha.value
        })
    });

    if (resposta.ok) {
        trocarSenhaModal.close();
        mostrarAviso(t('trocar.sucesso'));
    } else {
        const dadosErro = await resposta.json();
        mensagemErroSenha.textContent = t(dadosErro.mensagem);
    }
});

carregarProjetos();