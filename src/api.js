const TOKEN_KEY = "fundacaobradesco_token";

export async function entrar(email, senha) {
  const resposta = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, senha }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.mensagem || "Erro ao realizar login.");
  }

  localStorage.setItem(TOKEN_KEY, dados.token);

  return dados;
}

export function sair() {
  localStorage.removeItem(TOKEN_KEY);
}

export function obterToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export async function requisicaoProtegida(url, opcoes = {}) {
  const token = obterToken();

  const resposta = await fetch(url, {
    ...opcoes,
    headers: {
      ...opcoes.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  return resposta;
}
