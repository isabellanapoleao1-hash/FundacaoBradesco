import { entrar, sair } from "../api.js";

export function renderLogin(app) {
  app.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <h1>Fundação Bradesco</h1>
        <h2>Entrar no sistema</h2>

        <form id="form-login">
          <label for="email">E-mail</label>
          <input
            type="email"
            id="email"
            placeholder="Digite seu e-mail"
            required
          >

          <label for="senha">Senha</label>
          <input
            type="password"
            id="senha"
            placeholder="Digite sua senha"
            required
          >

          <button type="submit">Entrar</button>

          <p id="mensagem"></p>
        </form>

        <button id="botao-sair" hidden>Sair</button>
      </div>
    </div>
  `;

  const formulario = document.querySelector("#form-login");
  const mensagem = document.querySelector("#mensagem");
  const botaoSair = document.querySelector("#botao-sair");

  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.querySelector("#email").value;
    const senha = document.querySelector("#senha").value;

    mensagem.textContent = "Verificando acesso...";

    try {
      const dados = await entrar(email, senha);

      mensagem.textContent = `Bem-vindo, ${dados.usuario.nome}!`;

      formulario.hidden = true;
      botaoSair.hidden = false;
    } catch (error) {
      mensagem.textContent = error.message;
    }
  });

  botaoSair.addEventListener("click", () => {
    sair();

    formulario.reset();
    formulario.hidden = false;
    botaoSair.hidden = true;

    mensagem.textContent = "Você saiu do sistema.";
  });
}
