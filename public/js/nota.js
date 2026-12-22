function mostrarNota(arquivo) {
    const comentarios = document.querySelector('.comentarios');

    const antigos = comentarios.querySelectorAll('.nota-card');

    for (const antigo of antigos) {
        antigo.remove();
    }

    if (!arquivo.nota) {
        return;
    }

    const notaCard = document.createElement('article');
    notaCard.className = 'nota-card';

    const tituloNota = document.createElement('h3');
    tituloNota.className = 'titulo-nota';
    tituloNota.textContent = t('nota.card.titulo');

    const notaTexto = document.createElement('p');
    notaTexto.className = 'nota-texto';
    notaTexto.textContent = arquivo.nota;

    notaCard.append(tituloNota, notaTexto);

    comentarios.querySelector('h2').after(notaCard);
}