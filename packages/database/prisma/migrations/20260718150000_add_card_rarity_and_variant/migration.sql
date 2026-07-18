-- AlterTable
ALTER TABLE "Card" ADD COLUMN     "rarity" TEXT;

-- AlterTable
ALTER TABLE "CollectionItem" ADD COLUMN     "variant" TEXT NOT NULL DEFAULT 'NORMAL';

-- DropIndex
DROP INDEX "CollectionItem_userId_cardId_key";

-- CreateIndex
CREATE UNIQUE INDEX "CollectionItem_userId_cardId_variant_key" ON "CollectionItem"("userId", "cardId", "variant");
