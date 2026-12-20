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

let todosProjetos = [];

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
            listaVazia.textContent = 'Você ainda não tem projetos. Clique em "+ Novo projeto" pra criar o primeiro!';
        } else {
            listaVazia.textContent = 'Nenhum projeto encontrado.';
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

        if (projeto.capa_id) {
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
        cliente.textContent = `Cliente: ${projeto.cliente}`;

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

        await fetch(`/api/projetos/${projetoCriado.id}/arquivos`, {
            method: 'POST',
            body: dados
        });

        projetoModal.close();
        carregarProjetos();
    }   
});

projetoModal.addEventListener('close', () => {
    projetoForm.reset();

    campoSenha.type = 'password';
    verSenhaBtn.textContent = 'Mostrar';
    verSenhaBtn.setAttribute('aria-label', 'Mostrar senha');

    arquivosTexto.textContent = 'Ou clique para escolher';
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
        verSenhaBtn.textContent = 'Ocultar';
        verSenhaBtn.setAttribute('aria-label', 'Ocultar senha');
    } else {
        campoSenha.type = 'password';
        verSenhaBtn.textContent = 'Mostrar';
        verSenhaBtn.setAttribute('aria-label', 'Mostrar senha');
    }
});

carregarProjetos();