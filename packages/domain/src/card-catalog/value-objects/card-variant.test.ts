import { describe, expect, it } from "vitest";
import { deriveCardVariants, isValidVariantForRarity } from "./card-variant";

describe("deriveCardVariants", () => {
  it("gives non-holo rarities a normal and a reverse foil printing", () => {
    for (const rarity of ["Common", "Uncommon", "Rare"]) {
      expect(deriveCardVariants(rarity)).toEqual(["NORMAL", "REVERSE_FOIL"]);
    }
  });

  it("gives Rare Holo a foil and a reverse foil printing", () => {
    expect(deriveCardVariants("Rare Holo")).toEqual(["FOIL", "REVERSE_FOIL"]);
  });

  it("gives ultra/special rarities a single foil printing", () => {
    for (const rarity of ["Double Rare", "Ultra Rare", "Illustration Rare", "Rare Holo EX"]) {
      expect(deriveCardVariants(rarity)).toEqual(["FOIL"]);
    }
  });

  it("is case- and whitespace-insensitive", () => {
    expect(deriveCardVariants("  common  ")).toEqual(["NORMAL", "REVERSE_FOIL"]);
    expect(deriveCardVariants("RARE HOLO")).toEqual(["FOIL", "REVERSE_FOIL"]);
  });

  it("falls back to a single foil printing for unknown or missing rarity", () => {
    expect(deriveCardVariants(null)).toEqual(["FOIL"]);
    expect(deriveCardVariants("Mega Hyper Rare")).toEqual(["FOIL"]);
  });
});

describe("isValidVariantForRarity", () => {
  it("accepts variants that the rarity produces", () => {
    expect(isValidVariantForRarity("Common", "REVERSE_FOIL")).toBe(true);
    expect(isValidVariantForRarity("Double Rare", "FOIL")).toBe(true);
  });

  it("rejects variants the rarity does not produce", () => {
    expect(isValidVariantForRarity("Common", "FOIL")).toBe(false);
    expect(isValidVariantForRarity("Double Rare", "NORMAL")).toBe(false);
  });
});
