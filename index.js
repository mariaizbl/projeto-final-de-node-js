import express from 'express'
import session from 'express-session'
import cookieParser from 'cookie-parser'

const host = '0.0.0.0';
const port = 5000;

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: 'biblioteca-segredo-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000 } 
}));

const USUARIO = 'admin';
const SENHA = 'admin';

const livros = [];
const leitores = [];

function autenticado(req, res, next) {
  if (req.session.usuarioLogado) {
    next();
  } else {
    res.redirect('/login');
  }
}

// ─── LOGIN ────

app.get('/login', (req, res) => {
  const erro = req.query.erro;

  const mensagens = {
    invalido: 'Usuário ou senha incorretos.',
    acesso: 'Faça login para acessar o sistema.',
  };

  const alertaErro = erro && mensagens[erro]
    ? `<div class="alert alert-danger" role="alert">${mensagens[erro]}</div>`
    : '';

  res.send(`
    <html lang="pt-br">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Login - Sistema de Biblioteca</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    </head>
    <body class="bg-light">
      <div class="container py-5">
        <div class="row justify-content-center">
          <div class="col-md-5">
            <div class="card shadow-sm border-0">
              <div class="card-body p-5">
                <div class="text-center mb-4">
                  <div class="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style="width:64px;height:64px">
                    <i class="bi bi-book fs-3"></i>
                  </div>
                  <h4 class="fw-bold">Sistema de Biblioteca</h4>
                  <p class="text-muted small">Faça login para acessar o sistema</p>
                </div>

                ${alertaErro}

                <form method="POST" action="/login" autocomplete="off">
                  <div class="mb-3">
                    <label class="form-label fw-semibold" for="usuario">Usuário</label>
                    <input type="text" class="form-control" id="usuario" name="usuario" placeholder="usuario" required>
                  </div>
                  <div class="mb-4">
                    <label class="form-label fw-semibold" for="senha">Senha</label>
                    <input type="password" class="form-control" id="senha" name="senha" placeholder="senha" required>
                  </div>
                  <button type="submit" class="btn btn-success w-100 fw-semibold">
                    <i class="bi bi-box-arrow-in-right me-2"></i>Entrar
                  </button>
                </form>

                <p class="text-center text-muted small mt-4 mb-0">Usuário: admin | Senha: admin</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.post('/login', (req, res) => {
  const { usuario, senha } = req.body;

  if (usuario === USUARIO && senha === SENHA) {
    req.session.usuarioLogado = usuario;
    return res.redirect('/menu');
  }

  res.redirect('/login?erro=invalido');
});

// ─── LOGOUT ────

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

// ─── MENU PRINCIPAL ────

app.get('/menu', autenticado, (req, res) => {
  const ultimoAcesso = req.cookies.ultimoAcesso || null;

  const agora = new Date().toLocaleString('pt-BR');
  res.cookie('ultimoAcesso', agora, { maxAge: 30 * 24 * 60 * 60 * 1000 });

  const bannerAcesso = ultimoAcesso
    ? `<div class="alert alert-warning d-flex align-items-center gap-2" role="alert">
        <i class="bi bi-clock"></i>
        <span><strong>Último acesso:</strong> ${ultimoAcesso}</span>
      </div>`
    : '';

  res.send(`
    <html lang="pt-br">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Menu - Sistema de Biblioteca</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    </head>
    <body class="bg-light">
      <nav class="navbar navbar-dark bg-success px-4">
        <span class="navbar-brand fw-bold"><i class="bi bi-book me-2"></i>Sistema de Biblioteca</span>
        <a href="/logout" class="btn btn-outline-light btn-sm">
          <i class="bi bi-box-arrow-right me-1"></i>Sair
        </a>
      </nav>

      <div class="container py-4">
        ${bannerAcesso}

        <h5 class="fw-bold mb-4">Menu Principal</h5>

        <div class="row g-4">
          <div class="col-md-6">
            <a href="/livros" class="text-decoration-none">
              <div class="card border-0 shadow-sm h-100 card-hover">
                <div class="card-body p-4">
                  <div class="bg-success bg-opacity-10 text-primary rounded-3 d-inline-flex p-3 mb-3">
                    <i class="bi bi-book fs-4"></i>
                  </div>
                  <h5 class="card-title fw-bold text-dark">Cadastro de Livros</h5>
                  <p class="card-text text-muted">Cadastre novos livros informando título, autor e código ISBN.</p>
                </div>
              </div>
            </a>
          </div>
          <div class="col-md-6">
            <a href="/leitores" class="text-decoration-none">
              <div class="card border-0 shadow-sm h-100 card-hover">
                <div class="card-body p-4">
                  <div class="bg-success bg-opacity-10 text-success rounded-3 d-inline-flex p-3 mb-3">
                    <i class="bi bi-people fs-4"></i>
                  </div>
                  <h5 class="card-title fw-bold text-dark">Cadastro de Leitores</h5>
                  <p class="card-text text-muted">Registre empréstimos de livros vinculando leitores aos livros cadastrados.</p>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      <style>
        .card-hover { transition: transform .15s, box-shadow .15s; cursor: pointer; }
        .card-hover:hover { transform: translateY(-3px); box-shadow: 0 .5rem 1.5rem rgba(0,0,0,.12) !important; }
      </style>
    </body>
    </html>
  `);
});

// ─── CADASTRO DE LIVROS ─────

app.get('/livros', autenticado, (req, res) => {
  const erros = req.query.erros ? req.query.erros.split(',') : [];
  const sucesso = req.query.sucesso;

  const mensagens = {
    titulo: 'O título do livro é obrigatório.',
    autor: 'O nome do autor é obrigatório.',
    isbn: 'O código ISBN / identificação é obrigatório.',
  };

  const alertaErros = erros.length > 0
    ? `<div class="alert alert-danger" role="alert">
        <ul class="mb-0">
          ${erros.filter(e => mensagens[e]).map(e => `<li>${mensagens[e]}</li>`).join('')}
        </ul>
      </div>`
    : '';

  const alertaSucesso = sucesso
    ? `<div class="alert alert-success d-flex align-items-center gap-2" role="alert">
        <i class="bi bi-check-circle-fill"></i> Livro cadastrado com sucesso!
      </div>`
    : '';

  const tabelaLivros = livros.length === 0
    ? `<p class="text-muted">Nenhum livro cadastrado ainda.</p>`
    : `<div class="table-responsive">
        <table class="table table-bordered table-striped align-middle">
          <thead class="table-dark">
            <tr>
              <th>#</th>
              <th>Título</th>
              <th>Autor</th>
              <th>ISBN</th>
            </tr>
          </thead>
          <tbody>
            ${livros.map((l, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${l.titulo}</td>
                <td>${l.autor}</td>
                <td><code>${l.isbn}</code></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;

  res.send(`
    <html lang="pt-br">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Cadastro de Livros</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    </head>
    <body class="bg-light">
      <nav class="navbar navbar-dark bg-success px-4">
        <span class="navbar-brand fw-bold"><i class="bi bi-book me-2"></i>Sistema de Biblioteca</span>
        <a href="/logout" class="btn btn-outline-light btn-sm">
          <i class="bi bi-box-arrow-right me-1"></i>Sair
        </a>
      </nav>

      <div class="container py-4">
        <div class="d-flex align-items-center gap-3 mb-4">
          <a href="/menu" class="btn btn-outline-secondary btn-sm">
            <i class="bi bi-arrow-left me-1"></i>Voltar ao Menu
          </a>
          <h5 class="fw-bold mb-0">Cadastro de Livros</h5>
        </div>

        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body p-4">
            <h6 class="fw-bold mb-3"><i class="bi bi-plus-circle me-2"></i>Novo Livro</h6>

            ${alertaErros}
            ${alertaSucesso}

            <form class="row g-3" method="POST" action="/livros">
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="titulo">Título do Livro *</label>
                <input type="text" class="form-control" id="titulo" name="titulo" placeholder="Ex: Pequeno Príncipe">
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="autor">Nome do Autor *</label>
                <input type="text" class="form-control" id="autor" name="autor" placeholder="Ex: Antoine de Saint-Exupéry">
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="isbn">Código ISBN / Identificação *</label>
                <input type="text" class="form-control" id="isbn" name="isbn" placeholder="Ex: 999-99-999-9999-9">
              </div>
              <div class="col-12">
                <button type="submit" class="btn btn-success">
                  <i class="bi bi-plus-circle me-2"></i>Cadastrar Livro
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h6 class="fw-bold mb-3">Livros Cadastrados (${livros.length})</h6>
            ${tabelaLivros}
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.post('/livros', autenticado, (req, res) => {
  const { titulo, autor, isbn } = req.body;

  const erros = [];
  if (!titulo || titulo == '') erros.push('titulo');
  if (!autor || autor == '')   erros.push('autor');
  if (!isbn || isbn == '')     erros.push('isbn');

  const mensagens = {
    titulo: 'O título do livro é obrigatório.',
    autor: 'O nome do autor é obrigatório.',
    isbn: 'O código ISBN / identificação é obrigatório.',
  };

  if (erros.length > 0) {
    const alertaErros = `<div class="alert alert-danger" role="alert">
      <ul class="mb-0">
        ${erros.filter(e => mensagens[e]).map(e => `<li>${mensagens[e]}</li>`).join('')}
      </ul>
    </div>`;

    return res.send(`
      <html lang="pt-br">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Cadastro de Livros</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
      </head>
      <body class="bg-light">
        <nav class="navbar navbar-dark bg-success px-4">
          <span class="navbar-brand fw-bold"><i class="bi bi-book me-2"></i>Sistema de Biblioteca</span>
          <a href="/logout" class="btn btn-outline-light btn-sm">
            <i class="bi bi-box-arrow-right me-1"></i>Sair
          </a>
        </nav>
        <div class="container py-4">
          <div class="d-flex align-items-center gap-3 mb-4">
            <a href="/menu" class="btn btn-outline-secondary btn-sm">
              <i class="bi bi-arrow-left me-1"></i>Voltar ao Menu
            </a>
            <h5 class="fw-bold mb-0">Cadastro de Livros</h5>
          </div>
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="fw-bold mb-3"><i class="bi bi-plus-circle me-2"></i>Novo Livro</h6>
              ${alertaErros}
              <form class="row g-3" method="POST" action="/livros">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="titulo">Título do Livro *</label>
                  <input type="text" class="form-control" id="titulo" name="titulo" value="${titulo}">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="autor">Nome do Autor *</label>
                  <input type="text" class="form-control" id="autor" name="autor" value="${autor}">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="isbn">Código ISBN / Identificação *</label>
                  <input type="text" class="form-control" id="isbn" name="isbn" value="${isbn}">
                </div>
                <div class="col-12">
                  <button type="submit" class="btn btn-success">
                    <i class="bi bi-plus-circle me-2"></i>Cadastrar Livro
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  }

  livros.push({
    id: livros.length + 1,
    titulo,
    autor,
    isbn
  });

  res.redirect('/livros?sucesso=1');
});

// ─── CADASTRO DE LEITORES ───
app.get('/leitores', autenticado, (req, res) => {
  const erros = req.query.erros ? req.query.erros.split(',') : [];
  const sucesso = req.query.sucesso;

  const mensagens = {
    nome: 'O nome do leitor é obrigatório.',
    cpf: 'O CPF / identificação é obrigatório.',
    telefone: 'O telefone para contato é obrigatório.',
    dataEmprestimo: 'A data de empréstimo é obrigatória.',
    dataDevolucao: 'A data de devolução é obrigatória.',
    livro: 'Selecione um livro.',
  };

  const alertaErros = erros.length > 0
    ? `<div class="alert alert-danger" role="alert">
        <ul class="mb-0">
          ${erros.filter(e => mensagens[e]).map(e => `<li>${mensagens[e]}</li>`).join('')}
        </ul>
      </div>`
    : '';

  const alertaSucesso = sucesso
    ? `<div class="alert alert-success d-flex align-items-center gap-2" role="alert">
        <i class="bi bi-check-circle-fill"></i> Leitor cadastrado com sucesso!
      </div>`
    : '';

  const opcoesLivros = livros.length === 0
    ? `<option value="">Nenhum livro cadastrado</option>`
    : `<option value="">Selecione um livro...</option>
       ${livros.map(l => `<option value="${l.id}">${l.titulo} — ${l.autor}</option>`).join('')}`;

  const aviso = livros.length === 0
    ? `<div class="alert alert-info d-flex align-items-center gap-2" role="alert">
        <i class="bi bi-info-circle"></i>
        Nenhum livro cadastrado. <a href="/livros" class="ms-1">Cadastre um livro primeiro.</a>
      </div>`
    : '';

  const tabelaLeitores = leitores.length === 0
    ? `<p class="text-muted">Nenhum empréstimo registrado ainda.</p>`
    : `<div class="table-responsive">
        <table class="table table-bordered table-striped align-middle">
          <thead class="table-dark">
            <tr>
              <th>#</th>
              <th>Leitor</th>
              <th>CPF</th>
              <th>Telefone</th>
              <th>Livro</th>
              <th>Empréstimo</th>
              <th>Devolução</th>
            </tr>
          </thead>
          <tbody>
            ${leitores.map((l, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${l.nome}</td>
                <td>${l.cpf}</td>
                <td>${l.telefone}</td>
                <td>${l.livro}</td>
                <td>${l.dataEmprestimo}</td>
                <td>${l.dataDevolucao}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>`;

  res.send(`
    <html lang="pt-br">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Cadastro de Leitores</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    </head>
    <body class="bg-light">
      <nav class="navbar navbar-dark bg-success px-4">
        <span class="navbar-brand fw-bold"><i class="bi bi-people me-2"></i>Sistema de Biblioteca</span>
        <a href="/logout" class="btn btn-outline-light btn-sm">
          <i class="bi bi-box-arrow-right me-1"></i>Sair
        </a>
      </nav>

      <div class="container py-4">
        <div class="d-flex align-items-center gap-3 mb-4">
          <a href="/menu" class="btn btn-outline-secondary btn-sm">
            <i class="bi bi-arrow-left me-1"></i>Voltar ao Menu
          </a>
          <h5 class="fw-bold mb-0">Cadastro de Leitores</h5>
        </div>

        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body p-4">
            <h6 class="fw-bold mb-3"><i class="bi bi-plus-circle me-2"></i>Novo Leitor / Empréstimo</h6>

            ${aviso}
            ${alertaErros}
            ${alertaSucesso}

            <form class="row g-3" method="POST" action="/leitores">
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="nome">Nome do Leitor *</label>
                <input type="text" class="form-control" id="nome" name="nome" placeholder="Ex: Maria Silva">
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="cpf">CPF / Identificação *</label>
                <input type="text" class="form-control" id="cpf" name="cpf" placeholder="Ex: 999.999.999-00">
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold" for="telefone">Telefone para Contato *</label>
                <input type="text" class="form-control" id="telefone" name="telefone" placeholder="Ex: (11) 99999-9999">
              </div>
              <div class="col-md-3">
                <label class="form-label fw-semibold" for="dataEmprestimo">Data de Empréstimo *</label>
                <input type="date" class="form-control" id="dataEmprestimo" name="dataEmprestimo">
              </div>
              <div class="col-md-3">
                <label class="form-label fw-semibold" for="dataDevolucao">Data de Devolução *</label>
                <input type="date" class="form-control" id="dataDevolucao" name="dataDevolucao">
              </div>
              <div class="col-12">
                <label class="form-label fw-semibold" for="livroId">Livro *</label>
                <select class="form-select" id="livroId" name="livroId" ${livros.length === 0 ? 'disabled' : ''}>
                  ${opcoesLivros}
                </select>
              </div>
              <div class="col-12">
                <button type="submit" class="btn btn-success" ${livros.length === 0 ? 'disabled' : ''}>
                  <i class="bi bi-plus-circle me-2"></i>Cadastrar Leitor
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h6 class="fw-bold mb-3">Empréstimos Registrados (${leitores.length})</h6>
            ${tabelaLeitores}
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.post('/leitores', autenticado, (req, res) => {
  const { nome, cpf, telefone, dataEmprestimo, dataDevolucao, livroId } = req.body;

  const erros = [];
  if (!nome || nome == '')                 erros.push('nome');
  if (!cpf || cpf == '')                   erros.push('cpf');
  if (!telefone || telefone == '')         erros.push('telefone');
  if (!dataEmprestimo || dataEmprestimo == '') erros.push('dataEmprestimo');
  if (!dataDevolucao || dataDevolucao == '')   erros.push('dataDevolucao');
  if (!livroId || livroId == '')           erros.push('livro');

  const mensagens = {
    nome: 'O nome do leitor é obrigatório.',
    cpf: 'O CPF / identificação é obrigatório.',
    telefone: 'O telefone para contato é obrigatório.',
    dataEmprestimo: 'A data de empréstimo é obrigatória.',
    dataDevolucao: 'A data de devolução é obrigatória.',
    livro: 'Selecione um livro.',
  };

  if (erros.length > 0) {
    const alertaErros = `<div class="alert alert-danger" role="alert">
      <ul class="mb-0">
        ${erros.filter(e => mensagens[e]).map(e => `<li>${mensagens[e]}</li>`).join('')}
      </ul>
    </div>`;

    const opcoesLivros = livros.length === 0
      ? `<option value="">Nenhum livro cadastrado</option>`
      : `<option value="">Selecione um livro...</option>
         ${livros.map(l => `<option value="${l.id}" ${l.id == livroId ? 'selected' : ''}>${l.titulo} — ${l.autor}</option>`).join('')}`;

    return res.send(`
      <html lang="pt-br">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Cadastro de Leitores</title>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
      </head>
      <body class="bg-light">
        <nav class="navbar navbar-dark bg-success px-4">
          <span class="navbar-brand fw-bold"><i class="bi bi-people me-2"></i>Sistema de Biblioteca</span>
          <a href="/logout" class="btn btn-outline-light btn-sm">
            <i class="bi bi-box-arrow-right me-1"></i>Sair
          </a>
        </nav>
        <div class="container py-4">
          <div class="d-flex align-items-center gap-3 mb-4">
            <a href="/menu" class="btn btn-outline-secondary btn-sm">
              <i class="bi bi-arrow-left me-1"></i>Voltar ao Menu
            </a>
            <h5 class="fw-bold mb-0">Cadastro de Leitores</h5>
          </div>
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <h6 class="fw-bold mb-3"><i class="bi bi-plus-circle me-2"></i>Novo Leitor / Empréstimo</h6>
              ${alertaErros}
              <form class="row g-3" method="POST" action="/leitores">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="nome">Nome do Leitor *</label>
                  <input type="text" class="form-control" id="nome" name="nome" value="${nome}">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="cpf">CPF / Identificação *</label>
                  <input type="text" class="form-control" id="cpf" name="cpf" value="${cpf}">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="telefone">Telefone para Contato *</label>
                  <input type="text" class="form-control" id="telefone" name="telefone" value="${telefone}">
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-semibold" for="dataEmprestimo">Data de Empréstimo *</label>
                  <input type="date" class="form-control" id="dataEmprestimo" name="dataEmprestimo" value="${dataEmprestimo}">
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-semibold" for="dataDevolucao">Data de Devolução *</label>
                  <input type="date" class="form-control" id="dataDevolucao" name="dataDevolucao" value="${dataDevolucao}">
                </div>
                <div class="col-12">
                  <label class="form-label fw-semibold" for="livroId">Livro *</label>
                  <select class="form-select" id="livroId" name="livroId">
                    ${opcoesLivros}
                  </select>
                </div>
                <div class="col-12">
                  <button type="submit" class="btn btn-success">
                    <i class="bi bi-plus-circle me-2"></i>Cadastrar Leitor
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
  }

  const livro = livros.find(l => l.id == livroId);

  leitores.push({
    id: leitores.length + 1,
    nome,
    cpf,
    telefone,
    dataEmprestimo,
    dataDevolucao,
    livro: livro ? livro.titulo : 'N/A'
  });

  res.redirect('/leitores?sucesso=1');
});
// ─── RAIZ ────
app.get('/', (req, res) => res.redirect('/login'));

app.listen(port, host, () => {
  console.log(`Servidor rodando 😎 http://${host}:${port}`);
});
