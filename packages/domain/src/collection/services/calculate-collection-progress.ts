import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";

export interface CollectionProgress {
  readonly set: CardSet;
  readonly ownedCount: number;
  readonly totalCount: number;
  readonly missingCount: number;
}

export function calculateCollectionProgress(
  sets: readonly CardSet[],
  cards: readonly Card[],
  ownedCardIds: ReadonlySet<string>,
): CollectionProgress[] {
  const cardsBySet = new Map<string, Card[]>();

  for (const card of cards) {
    const bucket = cardsBySet.get(card.setId);
    if (bucket) {
      bucket.push(card);
    } else {
      cardsBySet.set(card.setId, [card]);
    }
  }

  return sets.map((set) => {
    const setCards = cardsBySet.get(set.id) ?? [];
    const ownedCount = setCards.filter((card) => ownedCardIds.has(card.id)).length;
    const totalCount = setCards.length;

    return {
      set,
      ownedCount,
      totalCount,
      missingCount: totalCount - ownedCount,
    };
  });
}
