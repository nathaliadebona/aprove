function mostrarAviso(texto) {
    const antigo = document.querySelector('.aviso');

    if(antigo) {
        antigo.remove();
    }

    const aviso = document.createElement('div');
    aviso.textContent = texto;
    aviso.className = 'aviso';
    aviso.setAttribute('role', 'status');

    document.body.appendChild(aviso);

    setTimeout(() => {
        aviso.remove();
    }, 3500);
}
