# Pokemanager

Gerenciador de coleções de cartas Pokémon TCG: dashboard, portfólio por coleção (set),
controle de quantidade por carta, exportação em CSV/PDF e autenticação multiusuário.

## Stack

Monorepo Yarn (Berry) + Turborepo, Next.js App Router, GraphQL Yoga, Prisma + PostgreSQL,
Auth.js (Credentials), Tailwind CSS v4. Arquitetura em camadas (domain / database / auth /
graphql / ui) — veja `.claude/skills/project-architecture/skill.md` para as decisões.

## Setup

```bash
corepack enable
yarn install

cp .env.example .env
# edite .env e defina AUTH_SECRET com: openssl rand -base64 32

docker compose up -d postgres

yarn workspace @pokemanager/database run db:migrate --name init
yarn workspace @pokemanager/database run db:seed   # popula sets/cartas reais via pokemontcg.io

cp .env apps/web/.env.local
yarn workspace web run dev
```

Acesse http://localhost:3000 — crie uma conta em `/register`.

## Comandos úteis

- `yarn turbo run typecheck` — typecheck em todos os pacotes
- `yarn turbo run test` — testes unitários (Vitest) de domain/auth
- `yarn workspace web exec playwright test` — testes end-to-end (Playwright)
- `yarn workspace @pokemanager/database run db:seed` — resincroniza os sets/cartas mais
  recentes da Pokémon TCG API (padrão: 8 sets mais recentes, ajustável via `SEED_SET_COUNT`)

## Estrutura

```
apps/web/            Next.js App Router (páginas, rotas de API, features)
packages/domain/      Entidades, casos de uso, portas (sem dependências de framework)
packages/database/    Prisma, repositórios, ingestão da Pokémon TCG API
packages/auth/        Auth.js (Credentials) + hashing de senha
packages/graphql/      Schema, resolvers, mapeamento de erros
packages/ui/           Componentes com a identidade visual Pokémon
packages/shared/       Validação de variáveis de ambiente
packages/config/       tsconfig/eslint/tema compartilhados
```
