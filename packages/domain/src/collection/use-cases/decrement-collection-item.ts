import { NotFoundError } from "../../errors";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionItem } from "../entities/collection-item";
import type { CollectionRepository } from "../ports/collection-repository";
import { Quantity } from "../value-objects/quantity";

export interface DecrementCollectionItemInput {
  readonly userId: string;
  readonly cardId: string;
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

    const currentQuantity = await this.collectionRepository.getQuantity(
      input.userId,
      input.cardId,
    );

    const nextQuantity = Quantity.of(currentQuantity).decrement();

    return this.collectionRepository.setQuantity(
      input.userId,
      input.cardId,
      nextQuantity.toNumber(),
    );
  }
}
