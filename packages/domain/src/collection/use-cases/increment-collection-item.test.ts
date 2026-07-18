import { describe, expect, it } from "vitest";
import type { Card } from "../../card-catalog/entities/card";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import { NotFoundError } from "../../errors";
import type { CollectionItem } from "../entities/collection-item";
import type { CollectionRepository } from "../ports/collection-repository";
import { IncrementCollectionItem } from "./increment-collection-item";

const card: Card = {
  id: "card-1",
  setId: "set-1",
  number: "1",
  name: "Bulbasaur",
  images: { small: "small.png", large: "large.png" },
  rarity: "Common",
  variants: ["NORMAL", "REVERSE_FOIL"],
};

function buildCardCatalogRepository(cards: Card[] = [card]): CardCatalogRepository {
  return {
    listSets: async () => [],
    getSetById: async () => null,
    listCardsBySet: async () => cards,
    listAllCards: async () => cards,
    getCardById: async (cardId) => cards.find((c) => c.id === cardId) ?? null,
  };
}

function buildCollectionRepository(initial = new Map<string, number>()): CollectionRepository {
  const store = initial;

  return {
    getQuantity: async (userId, cardId, variant) => store.get(`${userId}:${cardId}:${variant}`) ?? 0,
    setQuantity: async (userId, cardId, variant, quantity): Promise<CollectionItem> => {
      store.set(`${userId}:${cardId}:${variant}`, quantity);
      return { userId, cardId, variant, quantity };
    },
    listByUser: async () => [],
  };
}

describe("IncrementCollectionItem", () => {
  it("increments the quantity for a card the user does not yet own", async () => {
    const useCase = new IncrementCollectionItem(
      buildCollectionRepository(),
      buildCardCatalogRepository(),
    );

    const result = await useCase.execute({ userId: "user-1", cardId: "card-1", variant: "NORMAL" });

    expect(result.quantity).toBe(1);
  });

  it("increments an existing quantity for the given variant", async () => {
    const collectionRepository = buildCollectionRepository(
      new Map([["user-1:card-1:REVERSE_FOIL", 3]]),
    );
    const useCase = new IncrementCollectionItem(collectionRepository, buildCardCatalogRepository());

    const result = await useCase.execute({
      userId: "user-1",
      cardId: "card-1",
      variant: "REVERSE_FOIL",
    });

    expect(result.quantity).toBe(4);
  });

  it("throws when the card does not exist in the catalog", async () => {
    const useCase = new IncrementCollectionItem(
      buildCollectionRepository(),
      buildCardCatalogRepository([]),
    );

    await expect(
      useCase.execute({ userId: "user-1", cardId: "missing", variant: "NORMAL" }),
    ).rejects.toThrow(NotFoundError);
  });

  it("throws when the variant is unavailable for the card", async () => {
    const useCase = new IncrementCollectionItem(
      buildCollectionRepository(),
      buildCardCatalogRepository(),
    );

    await expect(
      useCase.execute({ userId: "user-1", cardId: "card-1", variant: "FOIL" }),
    ).rejects.toThrow(NotFoundError);
  });
});
