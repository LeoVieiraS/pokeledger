import type { CollectionItem } from "../entities/collection-item";

export interface CollectionRepository {
  getQuantity(userId: string, cardId: string): Promise<number>;
  setQuantity(userId: string, cardId: string, quantity: number): Promise<CollectionItem>;
  listByUser(userId: string): Promise<CollectionItem[]>;
}
