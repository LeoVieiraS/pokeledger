import { NotFoundError } from "../../errors";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CardVariant } from "../../card-catalog/value-objects/card-variant";
import type { CollectionItem } from "../entities/collection-item";
import type { CollectionRepository } from "../ports/collection-repository";
import { Quantity } from "../value-objects/quantity";

export interface DecrementCollectionItemInput {
  readonly userId: string;
  readonly cardId: string;
  readonly variant: CardVariant;
}

export class DecrementCollectionItem {
  constructor(
    private readonly collectionRepository: CollectionRepository,
    private readonly cardCatalogRepository: CardCatalogRepository,
  ) {}

  async execute(input: DecrementCollectionItemInput): Promise<CollectionItem> {
    const card = await this.cardCatalogRepository.getCardById(input.cardId);

    if (!card) {
      throw new NotFoundError("Carta não encontrada");
    }

    if (!card.variants.includes(input.variant)) {
      throw new NotFoundError("Versão indisponível para esta carta");
    }

    const currentQuantity = await this.collectionRepository.getQuantity(
      input.userId,
      input.cardId,
      input.variant,
    );

    const nextQuantity = Quantity.of(currentQuantity).decrement();

    return this.collectionRepository.setQuantity(
      input.userId,
      input.cardId,
      input.variant,
      nextQuantity.toNumber(),
    );
  }
}
