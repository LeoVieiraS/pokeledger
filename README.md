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

> **Confirmação de e-mail em dev:** a conta nasce pendente e só autentica depois de confirmada. Sem
> `RESEND_API_KEY` configurada, o app usa o `ConsoleAccountNotifier` e **imprime o link de
> confirmação no stdout do `yarn dev`** em vez de enviar e-mail. Copie o link de lá para ativar a
> conta. O mesmo vale para o link de redefinição de senha.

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

## Contas e e-mail

O cadastro exige um e-mail real: a conta nasce com `emailVerifiedAt` nulo e o `authorize()` do
Auth.js **recusa o login até a confirmação** — o cadastro não autentica ninguém. Fluxos disponíveis:

| Rota | Papel |
|---|---|
| `/verify-email?token=…` | confirma a conta (idempotente: clicar duas vezes dá sucesso) |
| `/resend-verification` | reenvia o link de confirmação |
| `/forgot-password` | pede o link de redefinição de senha |
| `/reset-password?token=…` | define a nova senha |

Decisões que não são óbvias no código:

- **Os tokens são gravados só como SHA-256.** O valor em texto puro existe em memória e dentro do
  e-mail, nunca no banco nem em log. Não é bcrypt porque o token já tem 256 bits de entropia (não há
  dicionário a atacar) e um hash salgado impediria a busca por índice único.
- **Reenvio e redefinição sempre respondem sucesso**, mesmo para e-mail sem conta. Diferenciar as
  respostas transformaria os formulários num verificador de quem está cadastrado. O cadastro é a
  exceção consciente: e-mail duplicado retorna conflito, porque o contrário arruinaria a experiência.
- **A confirmação acontece no cliente, não no `GET` da página.** Scanners corporativos de link
  (Outlook SafeLinks, antivírus) abrem os links do e-mail automaticamente e queimariam o token de uso
  único antes do usuário clicar. Eles não executam JavaScript.
- **A checagem de conta pendente vem depois da senha** no `verifyCredentials`. Antes, o login viraria
  um oráculo de quais e-mails têm cadastro pendente para quem não sabe a senha.
- **Falha de entrega nunca vira erro para quem chamou.** O `AccountTokenIssuer` engole a exceção
  do envio e a registra no log. São duas razões: o cadastro não pode deixar a conta criada e
  inacessível (sem login por estar pendente, sem recadastro por "e-mail já cadastrado"); e, nos
  fluxos de reenvio e recuperação, a diferença entre "sucesso" (e-mail desconhecido, nada enviado)
  e "erro" (e-mail conhecido, envio falhou) denunciaria justamente quem tem conta. O token fica
  gravado, então o link continua válido se a entrega for retomada.
- **Limitação conhecida:** com `session.strategy = "jwt"` e sem adapter, sessões já emitidas
  sobrevivem à troca de senha até expirarem. Corrigir exige gravar `passwordChangedAt` e comparar com
  o `iat` no callback `jwt` — custa uma leitura de usuário por requisição.

Rate limiting é só o cooldown de 60s por conta/finalidade dentro do `AccountTokenIssuer`. Limite por
IP (Vercel WAF ou Upstash) continua fora do escopo.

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

## Deploy na Vercel

O projeto Vercel precisa de:

- **Root Directory** = `apps/web` (onde fica o `vercel.json`), framework **Next.js**.
- **Env var `ENABLE_EXPERIMENTAL_COREPACK=1`** — sem isso a Vercel instala com Yarn 1, que não
  entende o protocolo `workspace:*` do lockfile Yarn 4.
- Envs: `DATABASE_URL` (pooled) e `DIRECT_URL` (não-pooled, para `prisma migrate`), `AUTH_SECRET`,
  `CRON_SECRET`. O banco é provisionado pela integração Neon do Marketplace, que injeta
  `DATABASE_URL` e `DATABASE_URL_UNPOOLED` — o `DIRECT_URL` é uma cópia deste último.
- **`RESEND_API_KEY` e `EMAIL_FROM`** (obrigatórias em produção — sem elas ninguém confirma cadastro
  nem recupera senha). Provisionar com
  `vercel integration add resend -m domain=<seu-dominio> -m region=sa-east-1 -p free`. **A Resend
  exige um domínio próprio verificado**: o remetente padrão `onboarding@resend.dev` só entrega para
  o e-mail dono da conta, então sem DNS configurado o cadastro não funciona para usuários reais.

O `buildCommand` (em `apps/web/vercel.json`) roda `prisma migrate deploy` antes do build, então
migrations são aplicadas a cada deploy. O `prisma generate` roda via task `build` do pacote
`@pokeledger/database` (dependência `^build` do turbo).

### Query engine do Prisma nas funções serverless

O client é gerado em `packages/database/prisma/generated`, mas o caminho absoluto que o Prisma grava
no bundle é o da máquina de build (`/vercel/path0/...`), que não existe na lambda. Em runtime ele só
procura o engine em caminhos relativos ao diretório da app — por isso
`apps/web/scripts/copy-prisma-engine.mjs` copia os binários para `apps/web/prisma/generated` antes do
`next build`, e o `outputFileTracingIncludes` (em `next.config.ts`) os inclui no bundle da função.
O `binaryTargets` no `schema.prisma` garante que o engine `rhel-openssl-3.0.x` (runtime da Vercel)
seja gerado junto com o `native` do dev local.

**Sintoma se algo disso quebrar:** todas as rotas que tocam o banco falham em runtime com
`PrismaClientInitializationError: could not locate the Query Engine` — mas o **build passa normal**.
Só um request real à aplicação detecta isso.

> **Atenção:** o `package.json` da raiz **não** pode ter `"type": "module"`. A Vercel guarda o
> binário do Yarn baixado pelo corepack em `.vercel/cache/corepack/`, dentro do projeto; o Node
> resolve o tipo de módulo desse arquivo pelo `package.json` mais próximo acima dele — que é o da
> raiz — e carregar o `yarn.js` como ESM quebra o install com `Dynamic require of "util" is not
> supported`. Cada pacote em `packages/*` declara o próprio `"type": "module"`, e o
> `eslint.config.mjs` usa a extensão explícita, então nada depende do campo na raiz.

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
