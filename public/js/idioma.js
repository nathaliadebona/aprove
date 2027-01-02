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
        'entrada.enviado-por': 'Enviado por',
        'entrada.arquivo.singular': 'arquivo',
        'entrada.arquivo.plural': 'arquivos',

        /* DASHBOARD */
        'dashboard.title': 'Aprovê | Meus projetos',
        'dashboard.sair': 'Sair',
        'dashboard.titulo': 'Meus projetos',
        'dashboard.novo-projeto.btn': '+ Novo projeto',
        'dashboard.busca.placeholder': 'Buscar por projeto ou cliente',
        'dashboard.busca.aria': 'Buscar por projeto ou por cliente',
        'dashboard.ordem.aria': 'Ordenar por',
        'dashboard.ordem.recentes': 'Recentes',
        'dashboard.ordem.antigos': 'Antigos',
        'dashboard.ordem.nome': 'Nome',
        'novo-projeto.titulo': 'Novo projeto',
        'novo-projeto.fechar.aria': 'Fechar',
        'novo-projeto.nome': 'Nome do projeto',
        'novo-projeto.nome.placeholder': 'Campanha de Verão',
        'novo-projeto.cliente': 'Cliente',
        'novo-projeto.cliente.placeholder': 'Marina',
        'novo-projeto.senha': 'Senha para o cliente',
        'novo-projeto.senha.placeholder': 'Crie uma senha',
        'novo-projeto.arquivo': 'Arraste imagens ou PDFs aqui',
        'novo-projeto.arquivo.escolher': 'Ou clique para escolher',
        'novo-projeto.criar.btn': 'Criar projeto',
        /* TROCAR SENHA */
        'trocar.senha.btn': 'Trocar senha',
        'trocar.senha-atual': 'Senha atual',
        'trocar.nova-senha': 'Nova senha',
        'trocar.confirmar-senha': 'Confirme a nova senha',
        'trocar.salvar.btn': 'Salvar senha',
        'trocar.sucesso': 'Senha alterada!',
        /* DASHBOARD STATUS */
        'status.projeto.ajuste': 'Precisa de ajuste',
        'status.projeto.aguardando': 'Aguardando cliente',
        'status.projeto.aprovado': 'Aprovado',
        'status.arquivo.pendente': 'Pendente',
        'status.arquivo.aprovado': 'Aprovado',
        'status.arquivo.ajustar': 'Ajustar',
        'status.tipo.imagem': 'Imagem',
        'status.tipo.pdf': 'PDF',
        /* DASHBOARD MENSAGENS */
        'dashboard.cliente': 'Cliente',
        'dashboard.vazio.sem-projetos': 'Você ainda não tem projetos. Clique em "+ Novo projeto" pra criar o primeiro!',
        'dashboard.vazio.sem-resultado': 'Nenhum projeto encontrado.',
    
        /* PROJETO */
        'projeto.title': 'Aprovê | Projeto',
        'projeto.voltar': '← Voltar',
        'projeto.copiar-link.btn': 'Copiar link',
        'projeto.menu.aria': 'Mais ações',
        'projeto.editar.btn': 'Editar projeto',
        'projeto.remover.btn': 'Remover projeto',
        'projeto.arquivos.aria': 'Arquivos',
        'projeto.adicionar.btn': '+ Adicionar',
        'projeto.trocar-arquivo.btn': 'Trocar arquivo',
        'projeto.remover-arquivo.btn': 'Remover arquivo',
        'projeto.comentarios': 'Comentários',
        'editar.senha.placeholder': 'Deixe em branco para manter a atual',
        'editar.salvar.btn': 'Salvar alterações',
        'nota.titulo': 'Trocar arquivo?',
        'nota.alerta': 'Isso apaga os comentários deste arquivo.',
        'nota.mudancas': 'O que mudou?',
        'nota.mudancas.placeholder': 'Aumentei o logo',
        'nota.cancelar.btn': 'Cancelar',
        'nota.escolher.btn': 'Escolher arquivo',
        'editar.capa': 'Capa (opcional)',
        'zoom.menos.aria': 'Diminuir zoom',
        'zoom.mais.aria': 'Aumentar zoom',
        /* PROJETO MENSAGENS */
        'projeto.link-copiado': 'Link copiado!',
        'projeto.confirmar.arquivo': 'Remover',
        'projeto.confirmar.projeto-aviso': 'Todos os arquivos também serão removidos.',
        'nota.card.titulo': 'O que mudou',
        'confirmar.remover.btn': 'Remover',
        'projeto.arquivo-pagina': 'pág.',
        /* PROJETO RESPOSTAS */
        'resposta.responder': 'Responder',
        'resposta.titulo': '↳ Resposta',
        'resposta.editar': 'Editar resposta',

        /* REVISÃO */
        'revisao.title': 'Aprovê | Revisão',
        'revisao.aprovar-tudo.btn': 'Aprovar tudo',
        'revisao.aprovar.btn': 'Aprovar',
        'revisao.ajuste.btn': 'Pedir ajuste',
        'revisao.comentario': 'Seu comentário',
        'revisao.enviar.btn': 'Enviar',
        'revisao.editar-comentario': 'Editar',

        /* MENSAGENS SERVIDOR */
        'erro.login-invalido': 'E-mail ou senha incorretos.',
        'erro.campos-conta': 'Preencha nome, e-mail e senha.',
        'erro.conta-criada': 'Conta criada!',
        'erro.email-existe': 'Este e-mail já existe.',
        'erro.campos-entrada': 'Preencha nome e senha.',
        'erro.senha-incorreta': 'Senha incorreta.',
        'erro.campos-projeto': 'Preencha nome e cliente.',
        'erro.projeto-nao-encontrado': 'Projeto não encontrado.',
        'erro.tipo-arquivo': 'Só aceito imagens e PDFs.',
        'erro.arquivo-nao-encontrado': 'Arquivo não encontrado.',
        'erro.acesso-antes': 'Faça o acesso antes.',
        'erro.status-invalido': 'Status inválido.',
        'erro.comentario-vazio': 'Escreva o comentário.',
        'erro.posicao-invalida': 'Posição inválida.',
        'erro.campos-novo-projeto': 'Preencha nome, cliente e senha.',
        'erro.comentario-nao-encontrado': 'Comentário não encontrado.',
        'erro.comentario-alheio': 'Você só pode remover seus próprios comentários.',
        'erro.pagina-invalida': 'Página inválida.',
        'erro.capa-vazia': 'Nenhuma capa selecionada',
        'erro.capa-invalida': 'Capa inválida',
        'erro.campos-senha': 'Preencha os três campos.',
        'erro.senha-atual': 'A senha atual está incorreta.',
        'erro.senhas-diferentes': 'A nova senha e a confirmação não são iguais.',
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
        'entrada.enviado-por': 'Sent by',
        'entrada.arquivo.singular': 'file',
        'entrada.arquivo.plural': 'files',

        /* DASHBOARD */
        'dashboard.title': 'Aprovê | My projects',
        'dashboard.sair': 'Log out',
        'dashboard.titulo': 'My projects',
        'dashboard.novo-projeto.btn': '+ New project',
        'dashboard.busca.placeholder': 'Search by project or client',
        'dashboard.busca.aria': 'Search by project or by client',
        'dashboard.ordem.aria': 'Sort by',
        'dashboard.ordem.recentes': 'Newest',
        'dashboard.ordem.antigos': 'Oldest',
        'dashboard.ordem.nome': 'Name',
        'novo-projeto.titulo': 'New project',
        'novo-projeto.fechar.aria': 'Close',
        'novo-projeto.nome': 'Project name',
        'novo-projeto.nome.placeholder': 'Summer Campaign',
        'novo-projeto.cliente': 'Client',
        'novo-projeto.cliente.placeholder': 'Marina',
        'novo-projeto.senha': 'Password for the client',
        'novo-projeto.senha.placeholder': 'Create a password',
        'novo-projeto.arquivo': 'Drag images or PDFs here',
        'novo-projeto.arquivo.escolher': 'Or click to choose',
        'novo-projeto.criar.btn': 'Create project',
        /* TROCAR SENHA */
        'trocar.senha.btn': 'Change password',
        'trocar.senha-atual': 'Current password',
        'trocar.nova-senha': 'New password',
        'trocar.confirmar-senha': 'Confirm the new password',
        'trocar.salvar.btn': 'Save password',
        'trocar.sucesso': 'Password changed!',
        /* DASHBOARD STATUS */
        'status.projeto.ajuste': 'Needs changes',
        'status.projeto.aguardando': 'Waiting for client',
        'status.projeto.aprovado': 'Approved',
        'status.arquivo.pendente': 'Pending',
        'status.arquivo.aprovado': 'Approved',
        'status.arquivo.ajustar': 'Adjust',
        'status.tipo.imagem': 'Image',
        'status.tipo.pdf': 'PDF',
        /* DASHBOARD MENSAGENS */
        'dashboard.cliente': 'Client',
        'dashboard.vazio.sem-projetos': 'You don’t have any projects yet. Click “+ New project” to create your first one!',
        'dashboard.vazio.sem-resultado': 'No projects found.',
    
        /* PROJETO */
        'projeto.title': 'Aprovê | Project',
        'projeto.voltar': '← Back',
        'projeto.copiar-link.btn': 'Copy link',
        'projeto.menu.aria': 'More actions',
        'projeto.editar.btn': 'Edit project',
        'projeto.remover.btn': 'Remove project',
        'projeto.arquivos.aria': 'Files',
        'projeto.adicionar.btn': '+ Add',
        'projeto.trocar-arquivo.btn': 'Replace file',
        'projeto.remover-arquivo.btn': 'Remove file',
        'projeto.comentarios': 'Comments',
        'editar.senha.placeholder': 'Leave blank to keep the current one',
        'editar.salvar.btn': 'Save changes',
        'nota.titulo': 'Replace file?',
        'nota.alerta': 'This will delete the comments on this file.',
        'nota.mudancas': 'What changed?',
        'nota.mudancas.placeholder': 'I made the logo bigger',
        'nota.cancelar.btn': 'Cancel',
        'nota.escolher.btn': 'Choose file',
        'editar.capa': 'Cover (optional)',
        'zoom.menos.aria': 'Zoom out',
        'zoom.mais.aria': 'Zoom in',
        /* PROJETO MENSAGENS */
        'projeto.link-copiado': 'Link copied!',
        'projeto.confirmar.arquivo': 'Remove',
        'projeto.confirmar.projeto-aviso': 'All files will be removed too.',
        'nota.card.titulo': 'What changed',
        'confirmar.remover.btn': 'Remove',
        'projeto.arquivo-pagina': 'p.',
        /* PROJETO RESPOSTAS */
        'resposta.responder': 'Reply',
        'resposta.titulo': '↳ Reply',
        'resposta.editar': 'Edit reply',

        /* REVISÃO */
        'revisao.title': 'Aprovê | Review',
        'revisao.aprovar-tudo.btn': 'Approve all',
        'revisao.aprovar.btn': 'Approve',
        'revisao.ajuste.btn': 'Request changes',
        'revisao.comentario': 'Your comment',
        'revisao.enviar.btn': 'Send',
        'revisao.editar-comentario': 'Edit',
        'revisao.marcar.btn': 'Marcar área',   // em pt
        'revisao.marcar.btn': 'Mark area',     // em en

        /* MENSAGENS SERVIDOR */
        'erro.login-invalido': 'Incorrect email or password.',
        'erro.campos-conta': 'Fill in your name, email and password.',
        'erro.conta-criada': 'Account created!',
        'erro.email-existe': 'This email is already registered.',
        'erro.campos-entrada': 'Fill in your name and password.',
        'erro.senha-incorreta': 'Incorrect password.',
        'erro.campos-projeto': 'Fill in the name and client.',
        'erro.projeto-nao-encontrado': 'Project not found.',
        'erro.tipo-arquivo': 'Only images and PDFs are accepted.',
        'erro.arquivo-nao-encontrado': 'File not found.',
        'erro.acesso-antes': 'Please sign in first.',
        'erro.status-invalido': 'Invalid status.',
        'erro.comentario-vazio': 'Write your comment.',
        'erro.posicao-invalida': 'Invalid position.',
        'erro.campos-novo-projeto': 'Fill in the name, client, and password.',
        'erro.comentario-nao-encontrado': 'Comment not found.',
        'erro.comentario-alheio': 'You can only delete your own comments.',
        'erro.pagina-invalida': 'Invalid page.',
        'erro.capa-vazia': 'No cover selected',
        'erro.capa-invalida': 'Invalid cover',
        'erro.campos-senha': 'Fill in all three fields.',
        'erro.senha-atual': 'The current password is incorrect.',
        'erro.senhas-diferentes': 'The new password and the confirmation don’t match.',
    }
}

const idiomaBtn = document.querySelector('.idioma-btn');

let idiomaAtual = localStorage.getItem('idioma') || 'pt';

function t(chave) {
    return dicionario[idiomaAtual][chave] || chave;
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

if (idiomaBtn) {
    idiomaBtn.addEventListener('click', () => {
        const novoIdioma = idiomaAtual === 'pt' ? 'en' : 'pt';
        localStorage.setItem('idioma', novoIdioma);
        window.location.reload();
    });
}

traduzirPagina();