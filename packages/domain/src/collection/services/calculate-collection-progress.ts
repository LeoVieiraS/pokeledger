import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";

export interface CollectionProgress {
  readonly set: CardSet;
  readonly ownedCount: number;
  readonly totalCount: number;
  readonly missingCount: number;
}

/** Chave que identifica uma versão específica de uma carta possuída: `${cardId}|${variant}`. */
export function ownershipKey(cardId: string, variant: string): string {
  return `${cardId}|${variant}`;
}

export function calculateCollectionProgress(
  sets: readonly CardSet[],
  cards: readonly Card[],
  ownedKeys: ReadonlySet<string>,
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
    let totalCount = 0;
    let ownedCount = 0;

    for (const card of setCards) {
      for (const variant of card.variants) {
        totalCount += 1;
        if (ownedKeys.has(ownershipKey(card.id, variant))) {
          ownedCount += 1;
        }
      }
    }

    return {
      set,
      ownedCount,
      totalCount,
      missingCount: totalCount - ownedCount,
    };
  });
}
