import type { Card } from "../entities/card";
import type { CardSet } from "../entities/card-set";

export interface CardCatalogRepository {
  listSets(): Promise<CardSet[]>;
  getSetById(setId: string): Promise<CardSet | null>;
  listCardsBySet(setId: string): Promise<Card[]>;
  listAllCards(): Promise<Card[]>;
  getCardById(cardId: string): Promise<Card | null>;
}
