const novoProjetoBtn = document.getElementById('novo-projeto-btn');
const projetoModal = document.getElementById('projeto-modal');
const fecharModalBtn = document.getElementById('fechar-btn');

novoProjetoBtn.addEventListener('click', () => {
    projetoModal.showModal();
});

fecharModalBtn.addEventListener('click', () => {
    projetoModal.close();
});