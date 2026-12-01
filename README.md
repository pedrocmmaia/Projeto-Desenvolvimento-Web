# Inovatec AV2 — React + REST + PostgreSQL

Estrutura:

    av2-inovatec/
      backend/    API REST (Node + Express) + schema.sql
      frontend/   React (Vite) — as 6 paginas do site

## Como rodar (3 terminais)

### 1. Banco (PostgreSQL) — uma vez
    CREATE USER app WITH PASSWORD 'app123';
    CREATE DATABASE inovatec OWNER app;
As tabelas (cliente, servico_ti, solicitacao_servico) sao criadas pelo backend (`backend/schema.sql`)
e os 6 servicos de TI iniciais sao inseridos se a tabela estiver vazia.

### 2. Backend — porta 8080
    cd backend
    npm install
    npm start
Outro banco/senha: `DATABASE_URL=postgres://usuario:senha@localhost:5432/inovatec npm start`

### 3. Front — porta 5173
    cd frontend
    npm install
    npm run dev
Abra http://localhost:5173  (o Vite repassa "/api" para http://localhost:8080 — ver `vite.config.js`).

## Roteiro rapido de teste
1. "Cadastrar Cliente" (CPF valido de teste: 529.982.247-25; senha ex.: Abc@123).
2. "Login de Clientes" -> aparecem "Solicitar Servicos" e "Cadastrar Servico de TI".
3. Cadastre um servico, abra "Solicitar Servicos", inclua solicitacoes e clique "Atualizar solicitacoes".

## Endpoints (todos devolvem JSON com "status": "sucesso" | "erro" e "mensagem" em caso de erro)
| Funcionalidade | Requisicao | Retorno |
|---|---|---|
| Autenticacao | POST /api/autenticacao {login, senha} | {autenticado: true/false, nome} |
| Troca de senha | POST /api/clientes/troca-senha {login, senhaAtual, novaSenha} | {status, mensagem?} |
| Cadastro de cliente | POST /api/clientes {login, senha, nome, cpf, dataNascimento, telefone, estadoCivil, escolaridade} | {status, mensagem?} |
| Cadastro de servico | POST /api/servicos {nome, preco, prazo} | {status, mensagem?} |
| Consulta de servicos | GET /api/servicos | {status, servicos: [{id, nome, preco, prazo}]} |
| Ler solicitacoes | GET /api/solicitacoes?login=... | {status, solicitacoes: [...]} |
| Atualizar solicitacoes | PUT /api/solicitacoes {login, solicitacoes: [...]} | {status, mensagem?} |

Usar o SEU backend (Spring Boot etc.): so `frontend/src/api/inovatecApi.js` conhece o backend; mantenha o contrato acima.

## Origem do conteudo
O conteudo e o visual do site (historia, video, galeria, textos, CSS) seguem a versao mais recente do projeto
"Projeto-Desenvolvimento-Web" (HTML/CSS/JS), agora reescrita em React com backend e banco de dados.

## Equipe
**Pedro Maia** e **Gabriel Abreu** — Sistemas de Informacao, CESAR School.
