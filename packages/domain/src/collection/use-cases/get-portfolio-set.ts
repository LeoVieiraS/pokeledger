import { NotFoundError } from "../../errors";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionRepository } from "../ports/collection-repository";

export interface PortfolioCard {
  readonly card: Card;
  readonly quantity: number;
}

export interface PortfolioSet {
  readonly set: CardSet;
  readonly cards: PortfolioCard[];
}

export class GetPortfolioSet {
  constructor(
    private readonly cardCatalogRepository: CardCatalogRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(userId: string, setId: string): Promise<PortfolioSet> {
    const set = await this.cardCatalogRepository.getSetById(setId);

    if (!set) {
      throw new NotFoundError("Coleção não encontrada");
    }

    const [cards, items] = await Promise.all([
      this.cardCatalogRepository.listCardsBySet(setId),
      this.collectionRepository.listByUser(userId),
    ]);

    const quantityByCardId = new Map(items.map((item) => [item.cardId, item.quantity]));

    const portfolioCards = [...cards]
      .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
      .map((card) => ({
        card,
        quantity: quantityByCardId.get(card.id) ?? 0,
      }));

    return { set, cards: portfolioCards };
  }
}
