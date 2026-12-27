const zoomMaisBtn = document.getElementById('zoom-mais');
const zoomValor = document.getElementById('zoom-valor');
const zoomMenosBtn = document.getElementById('zoom-menos');

let nivelZoom = 100;

function aplicarZoom() {
    zoomValor.textContent = `${nivelZoom}%`;

    const imagemArea = document.querySelector('.imagem-area');
    imagemArea.style.zoom = nivelZoom / 100;
    imagemArea.style.setProperty('--zoom', nivelZoom / 100);
}

function resetarZoom() {
    nivelZoom = 100;
    zoomValor.textContent = '100%';
}

zoomMaisBtn.addEventListener('click', () => {
    if (nivelZoom < 300) {
        nivelZoom += 25;
        aplicarZoom();
    }
});

zoomMenosBtn.addEventListener('click', () => {
    if (nivelZoom > 100) {
        nivelZoom -= 25;
        aplicarZoom();
    }
});