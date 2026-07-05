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
    getQuantity: async (userId, cardId) => store.get(`${userId}:${cardId}`) ?? 0,
    setQuantity: async (userId, cardId, quantity): Promise<CollectionItem> => {
      store.set(`${userId}:${cardId}`, quantity);
      return { userId, cardId, quantity };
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

    const result = await useCase.execute({ userId: "user-1", cardId: "card-1" });

    expect(result.quantity).toBe(1);
  });

  it("increments an existing quantity", async () => {
    const collectionRepository = buildCollectionRepository(new Map([["user-1:card-1", 3]]));
    const useCase = new IncrementCollectionItem(collectionRepository, buildCardCatalogRepository());

    const result = await useCase.execute({ userId: "user-1", cardId: "card-1" });

    expect(result.quantity).toBe(4);
  });

  it("throws when the card does not exist in the catalog", async () => {
    const useCase = new IncrementCollectionItem(
      buildCollectionRepository(),
      buildCardCatalogRepository([]),
    );

    await expect(useCase.execute({ userId: "user-1", cardId: "missing" })).rejects.toThrow(
      NotFoundError,
    );
  });
});
