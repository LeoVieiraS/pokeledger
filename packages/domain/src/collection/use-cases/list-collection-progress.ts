import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionRepository } from "../ports/collection-repository";
import {
  calculateCollectionProgress,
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

    const ownedCardIds = new Set(
      items.filter((item) => item.quantity > 0).map((item) => item.cardId),
    );

    return calculateCollectionProgress(sets, cards, ownedCardIds).sort(
      (a, b) => new Date(b.set.releaseDate).getTime() - new Date(a.set.releaseDate).getTime(),
    );
  }
}
