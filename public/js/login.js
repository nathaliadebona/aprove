const criarNome = document.getElementById('novo-nome');
const trocarBtn = document.getElementById('trocar-btn');
const formTitulo = document.getElementById('form-titulo');
const enviarBtn = document.getElementById('enviar-btn');

trocarBtn.addEventListener('click', () => {
    criarNome.hidden = !criarNome.hidden;

    if (criarNome.hidden) {
        formTitulo.textContent = 'Entrar';
        trocarBtn.textContent = 'Criar conta';
        enviarBtn.textContent = 'Entrar';
    } else {
        formTitulo.textContent = 'Criar conta';
        trocarBtn.textContent = 'Já tenho conta';
        enviarBtn.textContent = 'Criar conta'
    }
});