import type { CardVariant, CollectionItem, CollectionRepository } from "@pokeledger/domain";
import type { PrismaClient } from "../client";

export class PrismaCollectionRepository implements CollectionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getQuantity(userId: string, cardId: string, variant: CardVariant): Promise<number> {
    const record = await this.prisma.collectionItem.findUnique({
      where: { userId_cardId_variant: { userId, cardId, variant } },
    });

    return record?.quantity ?? 0;
  }

  async setQuantity(
    userId: string,
    cardId: string,
    variant: CardVariant,
    quantity: number,
  ): Promise<CollectionItem> {
    const record = await this.prisma.collectionItem.upsert({
      where: { userId_cardId_variant: { userId, cardId, variant } },
      create: { userId, cardId, variant, quantity },
      update: { quantity },
    });

    return toDomainCollectionItem(record);
  }

  async listByUser(userId: string): Promise<CollectionItem[]> {
    const records = await this.prisma.collectionItem.findMany({ where: { userId } });
    return records.map(toDomainCollectionItem);
  }
}

interface PrismaCollectionItemRecord {
  userId: string;
  cardId: string;
  variant: string;
  quantity: number;
}

function toDomainCollectionItem(record: PrismaCollectionItemRecord): CollectionItem {
  return {
    userId: record.userId,
    cardId: record.cardId,
    variant: record.variant as CardVariant,
    quantity: record.quantity,
  };
}
