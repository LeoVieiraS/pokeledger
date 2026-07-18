import { describe, expect, it } from "vitest";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import { calculateCollectionProgress, ownershipKey } from "./calculate-collection-progress";

function buildSet(overrides: Partial<CardSet> = {}): CardSet {
  return {
    id: "set-1",
    name: "Paldea Evolved",
    series: "Scarlet & Violet",
    releaseDate: "2023/06/09",
    printedTotal: 2,
    images: { logo: "logo.png", symbol: "symbol.png" },
    ...overrides,
  };
}

function buildCard(overrides: Partial<Card> = {}): Card {
  return {
    id: "card-1",
    setId: "set-1",
    number: "1",
    name: "Bulbasaur",
    images: { small: "small.png", large: "large.png" },
    rarity: "Common",
    variants: ["NORMAL", "REVERSE_FOIL"],
    ...overrides,
  };
}

describe("calculateCollectionProgress", () => {
  it("counts each variant separately toward total, owned and missing", () => {
    const set = buildSet();
    const cards = [
      buildCard({ id: "card-1", number: "1", variants: ["NORMAL", "REVERSE_FOIL"] }),
      buildCard({ id: "card-2", number: "2", variants: ["FOIL"] }),
    ];

    const owned = new Set([
      ownershipKey("card-1", "NORMAL"),
      ownershipKey("card-2", "FOIL"),
    ]);

    const progress = calculateCollectionProgress([set], cards, owned);

    expect(progress).toEqual([
      {
        set,
        ownedCount: 2,
        totalCount: 3,
        missingCount: 1,
      },
    ]);
  });

  it("returns zero counts for a set with no cards", () => {
    const set = buildSet({ id: "empty-set" });

    const progress = calculateCollectionProgress([set], [], new Set());

    expect(progress).toEqual([{ set, ownedCount: 0, totalCount: 0, missingCount: 0 }]);
  });
});
