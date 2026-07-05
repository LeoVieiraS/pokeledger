import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionRepository } from "../ports/collection-repository";
import type { CollectionProgress } from "../services/calculate-collection-progress";
import { ListCollectionProgress } from "./list-collection-progress";

export interface DashboardStats {
  readonly totalCardsOwned: number;
  readonly totalCardsAvailable: number;
  readonly collectionsInProgress: CollectionProgress[];
}

export class GetDashboardStats {
  private readonly listCollectionProgress: ListCollectionProgress;

  constructor(
    cardCatalogRepository: CardCatalogRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {
    this.listCollectionProgress = new ListCollectionProgress(
      cardCatalogRepository,
      collectionRepository,
    );
  }

  async execute(userId: string): Promise<DashboardStats> {
    const [progress, items] = await Promise.all([
      this.listCollectionProgress.execute(userId),
      this.collectionRepository.listByUser(userId),
    ]);

    const totalCardsOwned = items.filter((item) => item.quantity > 0).length;
    const totalCardsAvailable = progress.reduce((sum, entry) => sum + entry.totalCount, 0);
    const collectionsInProgress = progress.filter(
      (entry) => entry.ownedCount > 0 && entry.ownedCount < entry.totalCount,
    );

    return {
      totalCardsOwned,
      totalCardsAvailable,
      collectionsInProgress,
    };
  }
}
