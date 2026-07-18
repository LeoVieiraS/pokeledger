import type { CardVariant } from "../../card-catalog/value-objects/card-variant";
import type { CollectionItem } from "../entities/collection-item";

export interface CollectionRepository {
  getQuantity(userId: string, cardId: string, variant: CardVariant): Promise<number>;
  setQuantity(
    userId: string,
    cardId: string,
    variant: CardVariant,
    quantity: number,
  ): Promise<CollectionItem>;
  listByUser(userId: string): Promise<CollectionItem[]>;
}
