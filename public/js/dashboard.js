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
        projetoModal.close();
        projetoForm.reset();
    }
});