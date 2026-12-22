const confirmarModal = document.getElementById('confirmar-modal');
const confirmarTexto = document.getElementById('confirmar-texto');
const confirmarOkBtn = document.getElementById('confirmar-ok');
const confirmarCancelarBtn = document.getElementById('confirmar-cancelar');

confirmarOkBtn.addEventListener('click', () => {
    confirmarModal.close('sim');
});

confirmarCancelarBtn.addEventListener('click', () => {
    confirmarModal.close('nao');
});

function confirmar(texto) {
    return new Promise((resolve) => {
        confirmarTexto.textContent = texto;

        confirmarModal.returnValue = '';

        confirmarModal.showModal();

        confirmarModal.addEventListener('close', () => {
            resolve(confirmarModal.returnValue === 'sim')
        }, { once: true });
    });
}