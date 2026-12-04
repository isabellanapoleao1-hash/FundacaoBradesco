import { entrar, sair, requisicaoProtegida } from "../api.js";

export function renderLogin(app) {
  app.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <h1>Fundação Bradesco</h1>
        <h2>Entrar no sistema</h2>

        <form id="form-login">
          <label for="email">E-mail</label>
          <input type="email" id="email" placeholder="Digite seu e-mail" required>

          <label for="senha">Senha</label>
          <input type="password" id="senha" placeholder="Digite sua senha" required>

          <button type="submit">Entrar</button>
          <p id="mensagem"></p>
        </form>
      </div>
    </div>
  `;

  const formulario = app.querySelector("#form-login");
  const mensagem = app.querySelector("#mensagem");

  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = app.querySelector("#email").value;
    const senha = app.querySelector("#senha").value;

    mensagem.textContent = "Verificando acesso...";

    try {
      const dados = await entrar(email, senha);
      renderPainel(app, dados.usuario.nome);
    } catch (error) {
      mensagem.textContent = error.message;
    }
  });
}

function renderPainel(app, nome) {
  app.innerHTML = `
    <div class="painel-container">
      <header class="painel-header">
        <div>
          <h1>Fundação Bradesco</h1>
          <p>Sistema de gerenciamento</p>
        </div>
        <button id="botao-sair">Sair</button>
      </header>

      <main class="painel-conteudo">
        <h2>Bem-vindo, ${escaparHtml(nome)}!</h2>
        <p>Selecione uma opção para continuar.</p>

        <div class="painel-cards">
          <div class="painel-card" id="card-categorias">
            <span>📁</span>
            <h3>Categorias</h3>
            <p>Gerenciamento das categorias de cursos.</p>
          </div>

          <div class="painel-card" id="card-alunos">
  <span>👥</span>
  <h3>Alunos</h3>
  <p>Gerenciamento dos alunos cadastrados.</p>
</div>

          <div class="painel-card" id="card-cursos">
            <span>📚</span>
            <h3>Cursos</h3>
            <p>Gerenciamento dos cursos disponíveis.</p>
          </div>

          <div class="painel-card" id="card-inscricoes">
            <span>📋</span>
            <h3>Inscrições</h3>
            <p>Gerenciamento das inscrições nos cursos.</p>
          </div>
        </div>
      </main>

      <footer class="painel-footer">
        Fundação Bradesco — Sistema de gerenciamento
      </footer>
    </div>
  `;

  app.querySelector("#card-categorias").addEventListener("click", () => {
    renderCategorias(app, nome);
  });
  app.querySelector("#card-alunos").addEventListener("click", () => {
    renderAlunos(app, nome);
  });
  app.querySelector("#card-cursos").addEventListener("click", () => {
    renderCursos(app, nome);
  });
  app.querySelector("#card-inscricoes").addEventListener("click", () => {
    renderInscricoes(app, nome);
  });
  app.querySelector("#botao-sair").addEventListener("click", () => {
    sair();
    renderLogin(app);
  });
}

async function renderCategorias(app, nome) {
  app.innerHTML = `
    <div class="painel-container">
      <header class="painel-header">
        <div>
          <h1>Fundação Bradesco</h1>
          <p>Sistema de gerenciamento</p>
        </div>
        <button id="botao-sair">Sair</button>
      </header>

      <main class="painel-conteudo">
        <button id="botao-voltar">← Voltar ao painel</button>

        <h2>Categorias</h2>
        <p>Consulte e cadastre as categorias dos cursos.</p>

        <form id="form-categoria" class="form-categoria">
          <label for="nome-categoria">Nome da categoria</label>
          <input
            type="text"
            id="nome-categoria"
            placeholder="Digite o nome da categoria"
            required
          >
          <button type="submit">Cadastrar categoria</button>
        </form>

        <p id="mensagem-categoria"></p>

        <h3>Categorias cadastradas</h3>
        <div id="lista-categorias">Carregando categorias...</div>
      </main>
    </div>
  `;

  app.querySelector("#botao-voltar").addEventListener("click", () => {
    renderPainel(app, nome);
  });

  app.querySelector("#botao-sair").addEventListener("click", () => {
    sair();
    renderLogin(app);
  });

  const formulario = app.querySelector("#form-categoria");
  const mensagem = app.querySelector("#mensagem-categoria");

  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nomeCategoria = app.querySelector("#nome-categoria").value.trim();

    if (!nomeCategoria) {
      mensagem.textContent = "Informe o nome da categoria.";
      return;
    }

    try {
      const resposta = await requisicaoProtegida("/api/categorias", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nome: nomeCategoria }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || dados.mensagem || "Erro ao cadastrar.");
      }

      mensagem.textContent = "Categoria cadastrada com sucesso!";
      formulario.reset();
      await carregarCategorias(app);
    } catch (error) {
      mensagem.textContent = error.message;
    }
  });

  await carregarCategorias(app);
}

async function carregarCategorias(app) {
  const lista = app.querySelector("#lista-categorias");

  try {
    const resposta = await requisicaoProtegida("/api/categorias");
    const categorias = await resposta.json();

    if (!resposta.ok) {
      throw new Error(categorias.erro || categorias.mensagem || "Erro ao buscar categorias.");
    }

    if (categorias.length === 0) {
      lista.textContent = "Nenhuma categoria cadastrada.";
      return;
    }

    lista.innerHTML = categorias
      .map(
        (categoria) => `
  <div class="categoria-item">
    <span>${escaparHtml(categoria.nome)}</span>

    <button
      type="button"
      class="botao-excluir-categoria"
      data-id="${Number(categoria.id_categoria)}"
    >
      Excluir
    </button>
  </div>
`,
      )
      .join("");

    lista.querySelectorAll(".botao-excluir-categoria").forEach((botao) => {
      botao.addEventListener("click", async () => {
        const id = botao.dataset.id;

        if (!confirm("Tem certeza que deseja excluir esta categoria?")) {
          return;
        }

        try {
          const resposta = await requisicaoProtegida(`/api/categorias/${id}`, {
            method: "DELETE",
          });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir categoria.");
          }

          await carregarCategorias(app);
        } catch (error) {
          alert(error.message);
        }
      });
    });
  } catch (error) {
    lista.textContent = error.message;
  }
}

function escaparHtml(valor) {
  return String(valor).replace(/[&<>"']/g, (caractere) => {
    const entidades = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entidades[caractere];
  });
}
async function renderAlunos(app, nome) {
  app.innerHTML = `
    <div class="painel-container">
      <header class="painel-header">
        <div>
          <h1>Fundação Bradesco</h1>
          <p>Sistema de gerenciamento</p>
        </div>
        <button id="botao-sair">Sair</button>
      </header>

      <main class="painel-conteudo">
        <button id="botao-voltar">← Voltar ao painel</button>
        <h2>Alunos</h2>
        <p>Consulte e cadastre os alunos.</p>

        <form id="form-aluno">
          <label for="nome-aluno">Nome</label>
          <input type="text" id="nome-aluno" required>

          <label for="email-aluno">E-mail</label>
          <input type="email" id="email-aluno" required>

          <label for="telefone-aluno">Telefone</label>
          <input type="text" id="telefone-aluno">

          <button type="submit">Cadastrar aluno</button>
        </form>

        <p id="mensagem-aluno"></p>
        <h3>Alunos cadastrados</h3>
        <div id="lista-alunos">Carregando alunos...</div>
      </main>
    </div>
  `;

  app.querySelector("#botao-voltar").addEventListener("click", () => {
    renderPainel(app, nome);
  });

  app.querySelector("#botao-sair").addEventListener("click", () => {
    sair();
    renderLogin(app);
  });

  const formulario = app.querySelector("#form-aluno");
  const mensagem = app.querySelector("#mensagem-aluno");

  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nomeAluno = app.querySelector("#nome-aluno").value.trim();
    const email = app.querySelector("#email-aluno").value.trim();
    const telefone = app.querySelector("#telefone-aluno").value.trim();

    try {
      const resposta = await requisicaoProtegida("/api/alunos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nomeAluno, email, telefone }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao cadastrar aluno.");
      }

      mensagem.textContent = "Aluno cadastrado com sucesso!";
      formulario.reset();
      await carregarAlunos(app);
    } catch (error) {
      mensagem.textContent = error.message;
    }
  });

  await carregarAlunos(app);
}

async function carregarAlunos(app) {
  const lista = app.querySelector("#lista-alunos");

  try {
    const resposta = await requisicaoProtegida("/api/alunos");
    const alunos = await resposta.json();

    if (!resposta.ok) {
      throw new Error(alunos.erro || "Erro ao buscar alunos.");
    }

    if (alunos.length === 0) {
      lista.textContent = "Nenhum aluno cadastrado.";
      return;
    }

    lista.innerHTML = alunos
      .map(
        (aluno) => `
      <div class="categoria-item">
        <span>
          ${escaparHtml(aluno.nome)} — ${escaparHtml(aluno.email)}
          ${aluno.telefone ? ` — ${escaparHtml(aluno.telefone)}` : ""}
        </span>
        <button
          type="button"
          class="botao-excluir-aluno"
          data-id="${Number(aluno.id_aluno)}"
        >
          Excluir
        </button>
      </div>
    `,
      )
      .join("");

    lista.querySelectorAll(".botao-excluir-aluno").forEach((botao) => {
      botao.addEventListener("click", async () => {
        const id = botao.dataset.id;

        if (!confirm("Deseja realmente excluir este aluno?")) return;

        try {
          const resposta = await requisicaoProtegida(`/api/alunos/${id}`, { method: "DELETE" });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir aluno.");
          }

          await carregarAlunos(app);
        } catch (error) {
          alert(error.message);
        }
      });
    });
  } catch (error) {
    lista.textContent = error.message;
  }
}

async function renderCursos(app, nome) {
  app.innerHTML = `
    <section class="painel">
      <h2>Gerenciamento de Cursos</h2>

      <button id="voltar-painel">Voltar</button>

      <h3>Cadastrar curso</h3>

      <form id="form-curso">
        <label>Categoria:</label>
        <select id="curso-categoria" required>
          <option value="">Carregando categorias...</option>
        </select>

        <label>Nome do curso:</label>
        <input type="text" id="curso-nome" required>

        <label>Descrição:</label>
        <textarea id="curso-descricao"></textarea>

        <label>Carga horária:</label>
        <input type="number" id="curso-carga" min="1" required>

        <label>Modalidade:</label>
        <input type="text" id="curso-modalidade" required>

        <button type="submit">Cadastrar curso</button>
      </form>

      <h3>Cursos cadastrados</h3>
      <div id="lista-cursos"></div>
    </section>
  `;

  app.querySelector("#voltar-painel").addEventListener("click", () => {
    renderPainel(app, nome);
  });

  await carregarCategoriasCurso(app);
  await carregarCursos(app);

  app.querySelector("#form-curso").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const resposta = await requisicaoProtegida("/api/cursos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_categoria: app.querySelector("#curso-categoria").value,
          nome: app.querySelector("#curso-nome").value,
          descricao: app.querySelector("#curso-descricao").value,
          carga_horaria: app.querySelector("#curso-carga").value,
          modalidade: app.querySelector("#curso-modalidade").value,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao cadastrar curso.");
      }

      alert("Curso cadastrado com sucesso!");
      app.querySelector("#form-curso").reset();
      await carregarCursos(app);
    } catch (error) {
      alert(error.message);
    }
  });
}

async function carregarCategoriasCurso(app) {
  const select = app.querySelector("#curso-categoria");

  try {
    const resposta = await requisicaoProtegida("/api/categorias");
    const categorias = await resposta.json();

    if (!resposta.ok) {
      throw new Error("Erro ao carregar categorias.");
    }

    select.innerHTML = `
      <option value="">Selecione uma categoria</option>
      ${categorias
        .map(
          (categoria) => `
        <option value="${categoria.id_categoria}">
          ${escaparHtml(categoria.nome)}
        </option>
      `,
        )
        .join("")}
    `;
  } catch (error) {
    select.innerHTML = `<option value="">${escaparHtml(error.message)}</option>`;
  }
}

async function carregarCursos(app) {
  const lista = app.querySelector("#lista-cursos");

  try {
    const resposta = await requisicaoProtegida("/api/cursos");
    const cursos = await resposta.json();

    if (!resposta.ok) {
      throw new Error("Erro ao carregar cursos.");
    }

    if (cursos.length === 0) {
      lista.textContent = "Nenhum curso cadastrado.";
      return;
    }

    lista.innerHTML = cursos
      .map(
        (curso) => `
      <div class="painel-card">
        <h3>${escaparHtml(curso.nome)}</h3>
        <p>Categoria: ${escaparHtml(curso.categoria)}</p>
        <p>Descrição: ${escaparHtml(curso.descricao || "Sem descrição")}</p>
        <p>Carga horária: ${curso.carga_horaria} horas</p>
        <p>Modalidade: ${escaparHtml(curso.modalidade)}</p>
        <button class="excluir-curso" data-id="${curso.id_curso}">
          Excluir
        </button>
      </div>
    `,
      )
      .join("");

    lista.querySelectorAll(".excluir-curso").forEach((botao) => {
      botao.addEventListener("click", async () => {
        if (!confirm("Deseja realmente excluir este curso?")) {
          return;
        }

        try {
          const resposta = await requisicaoProtegida(`/api/cursos/${botao.dataset.id}`, {
            method: "DELETE",
          });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir curso.");
          }

          await carregarCursos(app);
        } catch (error) {
          alert(error.message);
        }
      });
    });
  } catch (error) {
    lista.textContent = error.message;
  }
}

async function renderInscricoes(app, nome) {
  app.innerHTML = `
    <section class="painel">
      <h2>Gerenciamento de Inscrições</h2>

      <button id="voltar-painel">Voltar</button>

      <h3>Cadastrar inscrição</h3>

      <form id="form-inscricao">
        <label>Aluno:</label>
        <select id="inscricao-aluno" required>
          <option value="">Carregando alunos...</option>
        </select>

        <label>Curso:</label>
        <select id="inscricao-curso" required>
          <option value="">Carregando cursos...</option>
        </select>

        <button type="submit">Cadastrar inscrição</button>
      </form>

      <h3>Inscrições cadastradas</h3>
      <div id="lista-inscricoes"></div>
    </section>
  `;

  app.querySelector("#voltar-painel").addEventListener("click", () => {
    renderPainel(app, nome);
  });

  await carregarOpcoesInscricao(app);
  await carregarInscricoes(app);

  app.querySelector("#form-inscricao").addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const resposta = await requisicaoProtegida("/api/inscricoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_aluno: app.querySelector("#inscricao-aluno").value,
          id_curso: app.querySelector("#inscricao-curso").value,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao cadastrar inscrição.");
      }

      alert("Inscrição cadastrada com sucesso!");
      app.querySelector("#form-inscricao").reset();
      await carregarInscricoes(app);
    } catch (error) {
      alert(error.message);
    }
  });
}

async function carregarOpcoesInscricao(app) {
  const selectAluno = app.querySelector("#inscricao-aluno");
  const selectCurso = app.querySelector("#inscricao-curso");

  try {
    const [respostaAlunos, respostaCursos] = await Promise.all([
      requisicaoProtegida("/api/alunos"),
      requisicaoProtegida("/api/cursos"),
    ]);

    const alunos = await respostaAlunos.json();
    const cursos = await respostaCursos.json();

    if (!respostaAlunos.ok || !respostaCursos.ok) {
      throw new Error("Erro ao carregar alunos ou cursos.");
    }

    selectAluno.innerHTML = `
      <option value="">Selecione um aluno</option>
      ${alunos
        .map(
          (aluno) => `
        <option value="${aluno.id_aluno}">
          ${escaparHtml(aluno.nome)}
        </option>
      `,
        )
        .join("")}
    `;

    selectCurso.innerHTML = `
      <option value="">Selecione um curso</option>
      ${cursos
        .map(
          (curso) => `
        <option value="${curso.id_curso}">
          ${escaparHtml(curso.nome)}
        </option>
      `,
        )
        .join("")}
    `;
  } catch (error) {
    selectAluno.innerHTML = `<option value="">${escaparHtml(error.message)}</option>`;
    selectCurso.innerHTML = `<option value="">${escaparHtml(error.message)}</option>`;
  }
}

async function carregarInscricoes(app) {
  const lista = app.querySelector("#lista-inscricoes");

  try {
    const resposta = await requisicaoProtegida("/api/inscricoes");
    const inscricoes = await resposta.json();

    if (!resposta.ok) {
      throw new Error("Erro ao carregar inscrições.");
    }

    if (inscricoes.length === 0) {
      lista.textContent = "Nenhuma inscrição cadastrada.";
      return;
    }

    lista.innerHTML = inscricoes
      .map(
        (inscricao) => `
      <div class="painel-card">
        <h3>${escaparHtml(inscricao.aluno)}</h3>
        <p>Curso: ${escaparHtml(inscricao.curso)}</p>
        <p>Data: ${escaparHtml(String(inscricao.data_inscricao))}</p>
        <p>Status: ${escaparHtml(inscricao.status)}</p>
        <button class="excluir-inscricao" data-id="${inscricao.id_inscricao}">
          Excluir
        </button>
      </div>
    `,
      )
      .join("");

    lista.querySelectorAll(".excluir-inscricao").forEach((botao) => {
      botao.addEventListener("click", async () => {
        if (!confirm("Deseja realmente excluir esta inscrição?")) {
          return;
        }

        try {
          const resposta = await requisicaoProtegida(`/api/inscricoes/${botao.dataset.id}`, {
            method: "DELETE",
          });

          const dados = await resposta.json();

          if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir inscrição.");
          }

          await carregarInscricoes(app);
        } catch (error) {
          alert(error.message);
        }
      });
    });
  } catch (error) {
    lista.textContent = error.message;
  }
}
