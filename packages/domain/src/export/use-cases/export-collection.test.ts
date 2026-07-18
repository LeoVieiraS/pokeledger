import { describe, expect, it } from "vitest";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import { NotFoundError } from "../../errors";
import type { CollectionRepository } from "../../collection/ports/collection-repository";
import { ExportCollection } from "./export-collection";

const set: CardSet = {
  id: "set-1",
  name: "Paldea Evolved",
  series: "Scarlet & Violet",
  releaseDate: "2023/06/09",
  printedTotal: 2,
  ptcgoCode: "PAL",
  images: { logo: "logo.png", symbol: "symbol.png" },
};

const cards: Card[] = [
  {
    id: "card-1",
    setId: "set-1",
    number: "1",
    name: "Bulbasaur",
    images: { small: "", large: "" },
    rarity: "Common",
    variants: ["NORMAL", "REVERSE_FOIL"],
  },
  {
    id: "card-2",
    setId: "set-1",
    number: "2",
    name: "Ivysaur",
    images: { small: "", large: "" },
    rarity: "Common",
    variants: ["NORMAL", "REVERSE_FOIL"],
  },
];

function buildCardCatalogRepository(): CardCatalogRepository {
  return {
    listSets: async () => [set],
    getSetById: async (setId) => (setId === set.id ? set : null),
    listCardsBySet: async () => cards,
    listAllCards: async () => cards,
    getCardById: async (cardId) => cards.find((c) => c.id === cardId) ?? null,
  };
}

function buildCollectionRepository(): CollectionRepository {
  return {
    getQuantity: async () => 0,
    setQuantity: async (userId, cardId, variant, quantity) => ({
      userId,
      cardId,
      variant,
      quantity,
    }),
    listByUser: async () => [
      { userId: "user-1", cardId: "card-1", variant: "REVERSE_FOIL", quantity: 2 },
    ],
  };
}

describe("ExportCollection", () => {
  it("returns all rows with ownership flags for scope=all", async () => {
    const useCase = new ExportCollection(buildCardCatalogRepository(), buildCollectionRepository());

    const rows = await useCase.execute({ userId: "user-1", scope: "all" });

    expect(rows).toEqual([
      {
        collectionName: "Paldea Evolved",
        name: "Bulbasaur",
        code: "1/2",
        owned: true,
        setCode: "PAL",
        number: "1",
        printedTotal: 2,
      },
      {
        collectionName: "Paldea Evolved",
        name: "Ivysaur",
        code: "2/2",
        owned: false,
        setCode: "PAL",
        number: "2",
        printedTotal: 2,
      },
    ]);
  });

  it("filters to only owned cards for scope=owned", async () => {
    const useCase = new ExportCollection(buildCardCatalogRepository(), buildCollectionRepository());

    const rows = await useCase.execute({ userId: "user-1", scope: "owned" });

    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe("Bulbasaur");
  });

  it("filters to only missing cards for scope=missing", async () => {
    const useCase = new ExportCollection(buildCardCatalogRepository(), buildCollectionRepository());

    const rows = await useCase.execute({ userId: "user-1", scope: "missing" });

    expect(rows).toHaveLength(1);
    expect(rows[0]?.name).toBe("Ivysaur");
  });

  it("throws when filtering by an unknown set", async () => {
    const useCase = new ExportCollection(buildCardCatalogRepository(), buildCollectionRepository());

    await expect(
      useCase.execute({ userId: "user-1", setId: "unknown", scope: "all" }),
    ).rejects.toThrow(NotFoundError);
  });
});
