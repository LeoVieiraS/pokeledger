import type { CollectionItem, CollectionRepository } from "@pokemanager/domain";
import type { PrismaClient } from "../client";

export class PrismaCollectionRepository implements CollectionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getQuantity(userId: string, cardId: string): Promise<number> {
    const record = await this.prisma.collectionItem.findUnique({
      where: { userId_cardId: { userId, cardId } },
    });

    return record?.quantity ?? 0;
  }

  async setQuantity(userId: string, cardId: string, quantity: number): Promise<CollectionItem> {
    const record = await this.prisma.collectionItem.upsert({
      where: { userId_cardId: { userId, cardId } },
      create: { userId, cardId, quantity },
      update: { quantity },
    });

    return { userId: record.userId, cardId: record.cardId, quantity: record.quantity };
  }

  async listByUser(userId: string): Promise<CollectionItem[]> {
    const records = await this.prisma.collectionItem.findMany({ where: { userId } });
    return records.map((record) => ({
      userId: record.userId,
      cardId: record.cardId,
      quantity: record.quantity,
    }));
  }
}
