const novoProjetoBtn = document.getElementById('novo-projeto-btn');
const projetoModal = document.getElementById('projeto-modal');
const fecharModalBtn = document.getElementById('fechar-btn');
const arquivosTexto = document.getElementById('arquivos-escolhidos');
const campoArquivo = document.getElementById('arquivo');
const sairBtn = document.getElementById('sair-btn');

novoProjetoBtn.addEventListener('click', () => {
    projetoModal.showModal();
});

fecharModalBtn.addEventListener('click', () => {
    projetoModal.close();
});

campoArquivo.addEventListener('change', () => {
    const arquivos = Array.from(campoArquivo.files);
    const nomes = arquivos.map((arquivo) => arquivo.name);
    console.log(arquivos);
    console.log(nomes);
    arquivosTexto.textContent = nomes.join(', ');
});

sairBtn.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login.html';
});