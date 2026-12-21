const dicionario = {
    pt: {
        'login.title': 'Aprovê | Login',
        'login.entrar': 'Entrar',
        'login.email': 'E-mail',
        'login.email.placeholder': 'Seu e-mail',
        'login.senha': 'Senha',
        'login.senha.placeholder': 'Sua senha',
        'criar.nome': 'Nome',
        'criar.nome.placeholder': 'Seu nome',
        'login.ver-senha.aria': 'Mostrar senha',
        'login.ocultar-senha.aria': 'Ocultar senha',
        'criar-conta.btn': 'Criar conta',
        'conta-existente.btn': 'Já tenho conta',
        'mostrar-senha.btn': 'Mostrar',
        'ocultar-senha.btn': 'Ocultar',

        /* ENTRADA */
        'entrada.title': 'Aprovê',
        'entrada.nome': 'Seu nome',
        'entrada.nome.placeholder': 'Como você se chama?',
        'entrada.senha': 'Senha do projeto',
        'entrada.senha.placeholder': 'A senha que você recebeu',
    },

    en: {
        'login.title': 'Aprovê | Log in',
        'login.entrar': 'Log in',
        'login.email': 'Email',
        'login.email.placeholder': 'Your email',
        'login.senha': 'Password',
        'login.senha.placeholder': 'Your password',
        'criar.nome': 'Name',
        'criar.nome.placeholder': 'Your name',
        'login.ver-senha.aria': 'Show password',
        'login.ocultar-senha.aria': 'Hide password',
        'criar-conta.btn': 'Create account',
        'conta-existente.btn': 'I already have an account',
        'mostrar-senha.btn': 'Show',
        'ocultar-senha.btn': 'Hide',

        /* ENTRADA */
        'entrada.title': 'Aprovê',
        'entrada.nome': 'Your name',
        'entrada.nome.placeholder': 'What is your name?',
        'entrada.senha': 'Project password',
        'entrada.senha.placeholder': 'The password you received',
    }
}

const idiomaBtn = document.querySelector('.idioma-btn');

let idiomaAtual = localStorage.getItem('idioma') || 'pt';

function t(chave) {
    return dicionario[idiomaAtual][chave];
}

function traduzirPagina() {
    const elementos = document.querySelectorAll('[data-i18n]');

    for (const elemento of elementos) {
        elemento.textContent = t(elemento.dataset.i18n);
    }

    const placeholders = document.querySelectorAll('[data-i18n-placeholder]');

    for (const placeholder of placeholders) {
        placeholder.setAttribute('placeholder', t(placeholder.dataset.i18nPlaceholder));
    }

    const ariaLabels = document.querySelectorAll('[data-i18n-aria]');

    for (const ariaLabel of ariaLabels) {
        ariaLabel.setAttribute('aria-label', t(ariaLabel.dataset.i18nAria));
    }

    document.documentElement.lang = idiomaAtual === 'pt' ? 'pt-BR' : 'en';
}

idiomaBtn.addEventListener('click', () => {
    const novoIdioma = idiomaAtual === 'pt' ? 'en' : 'pt';
    localStorage.setItem('idioma', novoIdioma);
    window.location.reload();
});

traduzirPagina();