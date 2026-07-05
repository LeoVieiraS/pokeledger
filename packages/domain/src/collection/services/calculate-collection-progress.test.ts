import { describe, expect, it } from "vitest";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import { calculateCollectionProgress } from "./calculate-collection-progress";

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
    ...overrides,
  };
}

describe("calculateCollectionProgress", () => {
  it("computes owned, total and missing counts per set", () => {
    const set = buildSet();
    const cards = [
      buildCard({ id: "card-1", number: "1" }),
      buildCard({ id: "card-2", number: "2" }),
    ];

    const progress = calculateCollectionProgress([set], cards, new Set(["card-1"]));

    expect(progress).toEqual([
      {
        set,
        ownedCount: 1,
        totalCount: 2,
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
