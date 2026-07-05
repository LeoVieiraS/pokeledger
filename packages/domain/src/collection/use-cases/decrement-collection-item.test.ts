import { describe, expect, it } from "vitest";
import type { Card } from "../../card-catalog/entities/card";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionItem } from "../entities/collection-item";
import type { CollectionRepository } from "../ports/collection-repository";
import { DecrementCollectionItem } from "./decrement-collection-item";

const card: Card = {
  id: "card-1",
  setId: "set-1",
  number: "1",
  name: "Bulbasaur",
  images: { small: "small.png", large: "large.png" },
};

function buildCardCatalogRepository(): CardCatalogRepository {
  return {
    listSets: async () => [],
    getSetById: async () => null,
    listCardsBySet: async () => [card],
    listAllCards: async () => [card],
    getCardById: async (cardId) => (cardId === card.id ? card : null),
  };
}

function buildCollectionRepository(initial = new Map<string, number>()): CollectionRepository {
  const store = initial;

  return {
    getQuantity: async (userId, cardId) => store.get(`${userId}:${cardId}`) ?? 0,
    setQuantity: async (userId, cardId, quantity): Promise<CollectionItem> => {
      store.set(`${userId}:${cardId}`, quantity);
      return { userId, cardId, quantity };
    },
    listByUser: async () => [],
  };
}

describe("DecrementCollectionItem", () => {
  it("decrements an owned quantity", async () => {
    const collectionRepository = buildCollectionRepository(new Map([["user-1:card-1", 2]]));
    const useCase = new DecrementCollectionItem(collectionRepository, buildCardCatalogRepository());

    const result = await useCase.execute({ userId: "user-1", cardId: "card-1" });

    expect(result.quantity).toBe(1);
  });

  it("clamps at zero instead of going negative", async () => {
    const useCase = new DecrementCollectionItem(
      buildCollectionRepository(),
      buildCardCatalogRepository(),
    );

    const result = await useCase.execute({ userId: "user-1", cardId: "card-1" });

    expect(result.quantity).toBe(0);
  });
});
