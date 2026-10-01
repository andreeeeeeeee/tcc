# TCC

Aplicação para organizar partidas esportivas em Rio Grande e cidades vizinhas: busca por esporte, local e horário, criação de partidas, inscrições, lista de espera, calendário, notificações e administração de usuários.

O repositório tem duas partes:

| Pasta  | O que é             | Como sobe                                                   |
| ------ | ------------------- | ----------------------------------------------------------- |
| `app/` | Interface em React  | Chama a API em `http://localhost:3333` (ou `VITE_API_URL`). |
| `api/` | API REST em Express | PostgreSQL via Docker, migrações e seed.                    |

A interface lê e grava no Postgres pela API. A busca, o calendário e os avisos mostram o que está no banco.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou 22
- npm
- [Docker](https://docs.docker.com/get-docker/) com Docker Compose, só para a API

## Interface

Na raiz do repositório:

```bash
cd app
npm install
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173) com a API já no ar. Os dados permanecem no Postgres.

Contas de demonstração (senha `senha123` para todas):

| E-mail            | Papel         |
| ----------------- | ------------- |
| `ana@email.com`   | usuário       |
| `admin@email.com` | administrador |

Outros scripts:

```bash
npm run build     # checagem de tipos e build de produção em app/dist
npm run preview   # serve o build localmente
```

## API

### 1. Banco

Na raiz do repositório:

```bash
docker compose up -d
```

O Postgres 16 fica em `localhost:5433` (usuário, senha e banco: `tcc`). Os dados ficam no volume `tcc_pg`.

### 2. Variáveis de ambiente

```bash
cd api
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

bash:

```bash
cp .env.example .env
```

O arquivo fica assim:

```env
DATABASE_URL=postgresql://tcc:tcc@localhost:5433/tcc
JWT_SECRET=troque-este-segredo
PORT=3333
```

Troque `JWT_SECRET` antes de usar fora da máquina local. A porta `5433` é a publicada pelo Compose; dentro do container o Postgres continua na `5432`.

### 3. Dependências, schema e dados iniciais

Ainda em `api/`:

```bash
npm install
npm run db:migrate
npm run db:seed
```

A migração cria as tabelas. O seed insere cidades, esportes, as contas de demonstração e, se ainda não houver partida, cinco partidas com inscrições e avisos. Registros que já existem não são duplicados.

Administrador da API: `admin@tcc.local` / `admin123`. A tela de login usa `ana@email.com` e `admin@email.com`.

### 4. Servidor

```bash
npm run dev
```

A API escuta em [http://localhost:3333](http://localhost:3333). `GET /health` responde `{ "status": "ok" }`.

Produção:

```bash
npm run build
npm start
```

`npm start` executa `dist/main/server.js` e também exige o `.env` (ou as mesmas variáveis no ambiente).

## Scripts da API

| Script                | Função                                                      |
| --------------------- | ----------------------------------------------------------- |
| `npm run dev`         | Sobe a API com recarga ao salvar (`tsx watch`)              |
| `npm run build`       | Compila TypeScript para `api/dist`                          |
| `npm start`           | Sobe o build compilado                                      |
| `npm run typecheck`   | Checagem de tipos, sem emitir arquivos                      |
| `npm run db:generate` | Gera uma nova migração Drizzle a partir do schema           |
| `npm run db:migrate`  | Aplica as migrações em `api/drizzle`                        |
| `npm run db:seed`     | Insere cidades, esportes, contas e partidas de demonstração |

## Endpoints

Rotas públicas: cadastro e login (`POST /auth/register`, `POST /auth/login`), cidades, esportes e busca de partidas.

Rotas autenticadas (cabeçalho `Authorization: Bearer <token>`): criar e cancelar partida, entrar e sair, calendário, notificações e a própria conta.

Rotas de administrador: `GET /admin/users` e `DELETE /admin/users/:id`.

## Parar o banco

Na raiz:

```bash
docker compose down
```

`docker compose down -v` também apaga o volume e os dados.
