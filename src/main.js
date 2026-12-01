import "./style.css";
import { renderLogin } from "./pages/login.js";

const app = document.querySelector("#app");

app.innerHTML = `
  <div id="status-api">
    <p>Status da API: <strong id="status">verificando...</strong></p>
  </div>

  <div id="login"></div>
`;

async function verificarApi() {
  const status = document.querySelector("#status");

  try {
    const resposta = await fetch("/api/health");
    const dados = await resposta.json();

    status.textContent = `${dados.status} (${dados.hora})`;
  } catch {
    status.textContent = "API fora do ar";
  }
}

renderLogin(document.querySelector("#login"));

verificarApi();
