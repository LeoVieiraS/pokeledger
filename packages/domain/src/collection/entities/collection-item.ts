import type { CardVariant } from "../../card-catalog/value-objects/card-variant";

export interface CollectionItem {
  readonly userId: string;
  readonly cardId: string;
  readonly variant: CardVariant;
  readonly quantity: number;
}
