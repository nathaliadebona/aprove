async function mostrarPDF(endereco, numeroPagina, destino = quadro) {
    const documento = await abrirPDF(endereco);

    const pagina = await documento.getPage(numeroPagina);
    const viewport = pagina.getViewport({ scale: 1.5 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    destino.append(canvas);

    await pagina.render({ canvas: canvas, viewport: viewport }).promise;
}

async function abrirPDF(endereco) {
    const base = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build';
    const pdfjsLib = await import(`${base}/pdf.min.mjs`);
    pdfjsLib.GlobalWorkerOptions.workerSrc = `${base}/pdf.worker.min.mjs`;

    const documento = await pdfjsLib.getDocument({ url: endereco }).promise;
        return documento;
}
