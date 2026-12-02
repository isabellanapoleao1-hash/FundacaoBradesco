# Fundação Bradesco

Sistema web desenvolvido como parte do Projeto Integrador Extensionista II, do curso de Análise e Desenvolvimento de Sistemas (ADS).

O projeto tem como objetivo desenvolver uma aplicação para apoiar atividades da Fundação Bradesco, permitindo o gerenciamento de categorias, alunos, cursos e inscrições.

## Tecnologias utilizadas

- HTML
- CSS
- JavaScript
- Vite+
- Node.js
- Express
- MySQL
- JWT (JSON Web Token)
- bcryptjs
- Git e GitHub

## Requisitos

- Node.js
- Git
- Vite+ (comando `vp`)
- MySQL Server
- MySQL Workbench (opcional)

## Como executar o projeto

1. Clone o repositório.
2. Entre na pasta do projeto.
3. Instale as dependências:

   `vp install`

4. Crie o banco de dados executando os arquivos `database/schema.sql` e `database/seed.sql` no MySQL Workbench, nesta ordem.
5. Crie o arquivo `.env` utilizando o `.env.example` como modelo.
6. Configure os dados de conexão com o MySQL e a chave secreta JWT.
7. Abra um terminal e inicie a API:

   `vp run api`

8. Abra outro terminal e inicie o frontend:

   `vp dev`

9. Acesse no navegador:

   `http://localhost:5173`

## Banco de dados

O projeto utiliza o MySQL com as seguintes tabelas:

- categoria
- aluno
- curso
- inscricao
- usuario

## Autenticação JWT

O sistema possui autenticação de usuários utilizando JSON Web Token (JWT).

As senhas são verificadas utilizando bcryptjs e os tokens são utilizados para proteger o acesso às rotas da API.

### Login

`POST /api/auth/login`

O login recebe e-mail e senha e retorna um token JWT quando as credenciais são válidas.

### Proteção das rotas

As rotas de categorias, alunos, cursos e inscrições exigem autenticação por meio de um token JWT no cabeçalho Authorization.

### Encerramento da sessão

O sistema possui uma funcionalidade de logout que remove o token armazenado no navegador.

## Conta de demonstração

- E-mail: `admin@fundacaobradesco.com`
- Senha: `Fundacao@2026`

## API

- `GET /api/health` — verifica o funcionamento da API e a conexão com o banco.
- `POST /api/auth/login` — realiza a autenticação.
- `/api/categorias` — gerenciamento de categorias.
- `/api/alunos` — gerenciamento de alunos.
- `/api/cursos` — gerenciamento de cursos.
- `/api/inscricoes` — gerenciamento de inscrições.

## Projeto acadêmico

Projeto Integrador Extensionista II - ADS.
