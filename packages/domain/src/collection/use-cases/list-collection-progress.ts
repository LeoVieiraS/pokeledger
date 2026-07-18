import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionRepository } from "../ports/collection-repository";
import {
  calculateCollectionProgress,
  ownershipKey,
  type CollectionProgress,
} from "../services/calculate-collection-progress";

export class ListCollectionProgress {
  constructor(
    private readonly cardCatalogRepository: CardCatalogRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(userId: string): Promise<CollectionProgress[]> {
    const [sets, cards, items] = await Promise.all([
      this.cardCatalogRepository.listSets(),
      this.cardCatalogRepository.listAllCards(),
      this.collectionRepository.listByUser(userId),
    ]);

    const ownedKeys = new Set(
      items
        .filter((item) => item.quantity > 0)
        .map((item) => ownershipKey(item.cardId, item.variant)),
    );

    return calculateCollectionProgress(sets, cards, ownedKeys).sort(
      (a, b) => new Date(b.set.releaseDate).getTime() - new Date(a.set.releaseDate).getTime(),
    );
  }
}
