-- Confirmação de e-mail e redefinição de senha.
--
-- Esta migration foi gerada com `--create-only` e editada à mão por dois motivos, ambos
-- relacionados às linhas que já existem na tabela User:
--
--   1. `updatedAt` é NOT NULL sem default no schema Prisma (@updatedAt só age em escritas feitas
--      pelo client). Adicionar a coluna direto quebraria com "column contains null values".
--   2. `emailVerifiedAt` nasce NULL, e NULL significa "conta não confirmada". Sem o backfill
--      abaixo, o primeiro deploy tranca TODOS os usuários existentes para fora — o authorize()
--      passa a recusar quem não tem a data preenchida. Isso não falharia nenhum build: quebraria
--      silenciosamente em produção.

-- AlterTable: as colunas entram permitindo NULL para não conflitar com as linhas existentes.
ALTER TABLE "User" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "updatedAt" TIMESTAMP(3);

-- Backfill: contas criadas antes da confirmação por e-mail existir são consideradas confirmadas
-- (a alternativa seria deslogar toda a base sem aviso). `updatedAt` recebe `createdAt` porque
-- nenhuma delas foi modificada desde a criação.
UPDATE "User" SET "emailVerifiedAt" = "createdAt" WHERE "emailVerifiedAt" IS NULL;
UPDATE "User" SET "updatedAt" = "createdAt" WHERE "updatedAt" IS NULL;

-- Só agora, com todas as linhas preenchidas, `updatedAt` pode virar NOT NULL como o schema pede.
ALTER TABLE "User" ALTER COLUMN "updatedAt" SET NOT NULL;

-- CreateTable
CREATE TABLE "UserToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserToken_tokenHash_key" ON "UserToken"("tokenHash");

-- CreateIndex
CREATE INDEX "UserToken_userId_purpose_idx" ON "UserToken"("userId", "purpose");

-- AddForeignKey
ALTER TABLE "UserToken" ADD CONSTRAINT "UserToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
