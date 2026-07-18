import { NotFoundError } from "../../errors";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import {
  CARD_VARIANTS,
  cardVariantLabel,
  type CardVariant,
} from "../../card-catalog/value-objects/card-variant";
import type { CollectionRepository } from "../ports/collection-repository";
import { ownershipKey } from "../services/calculate-collection-progress";

export interface PortfolioCard {
  readonly card: Card;
  readonly variant: CardVariant;
  readonly label: string;
  readonly quantity: number;
}

export interface PortfolioSet {
  readonly set: CardSet;
  readonly cards: PortfolioCard[];
}

const VARIANT_ORDER = new Map<CardVariant, number>(
  CARD_VARIANTS.map((variant, index) => [variant, index]),
);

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

    const quantityByKey = new Map(
      items.map((item) => [ownershipKey(item.cardId, item.variant), item.quantity]),
    );

    const portfolioCards: PortfolioCard[] = [...cards]
      .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
      .flatMap((card) =>
        [...card.variants]
          .sort((a, b) => (VARIANT_ORDER.get(a) ?? 0) - (VARIANT_ORDER.get(b) ?? 0))
          .map((variant) => ({
            card,
            variant,
            label: cardVariantLabel(variant),
            quantity: quantityByKey.get(ownershipKey(card.id, variant)) ?? 0,
          })),
      );

    return { set, cards: portfolioCards };
  }
}
