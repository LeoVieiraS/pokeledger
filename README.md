# PokeLedger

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

yarn workspace @pokeledger/database run db:migrate --name init
yarn workspace @pokeledger/database run db:seed   # popula sets/cartas reais via pokemontcg.io

cp .env apps/web/.env.local
yarn workspace web run dev
```

Acesse http://localhost:3000 — crie uma conta em `/register`.

## Comandos úteis

- `yarn turbo run typecheck` — typecheck em todos os pacotes
- `yarn turbo run test` — testes unitários (Vitest) de domain/auth
- `yarn workspace web exec playwright test` — testes end-to-end (Playwright)
- `yarn workspace @pokeledger/database run db:seed` — resincroniza os sets/cartas mais
  recentes da Pokémon TCG API (padrão: 8 sets mais recentes, ajustável via `SEED_SET_COUNT`)
- `SEED_ALL_SETS=true yarn workspace @pokeledger/database run db:seed` — backfill histórico:
  importa **todas** as coleções disponíveis (pula as que já existem). Demora alguns minutos.
- `yarn workspace @pokeledger/database run db:repair-variants` — corrige posses cuja versão
  (foil) não existe mais nas variants derivadas da carta, remapeando para uma versão válida
  (idempotente). Rode após mudanças na regra de variants ou na raridade das cartas.

## Atualização automática do catálogo

Sets novos são importados automaticamente por um cron diário na Vercel
(`apps/web/vercel.json` → `GET /api/cron/sync-catalog`, 06:00 UTC). A rota chama `syncCatalog()`
(em `packages/database/src/pokemon-tcg/sync-catalog.ts`), que verifica os sets mais recentes e só
baixa as cartas de sets ainda ausentes — barato quase todo dia, importando de fato só quando sai um
set novo. A rota exige `Authorization: Bearer $CRON_SECRET` (a Vercel injeta esse header quando a env
`CRON_SECRET` está definida). Rode manualmente com:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://SEU_APP/api/cron/sync-catalog
```

> Deploy na Vercel: defina o **Root Directory** do projeto como `apps/web` (onde fica o `vercel.json`).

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
