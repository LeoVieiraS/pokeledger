import type { PokemonTcgCard, PokemonTcgSet } from "./pokemon-tcg-client";

export interface CardSetRecord {
  id: string;
  name: string;
  series: string;
  releaseDate: string;
  printedTotal: number;
  ptcgoCode: string | null;
  logoUrl: string;
  symbolUrl: string;
}

export interface CardRecord {
  id: string;
  setId: string;
  number: string;
  name: string;
  rarity: string | null;
  smallImageUrl: string;
  largeImageUrl: string;
}

export function normalizeSet(raw: PokemonTcgSet): CardSetRecord {
  return {
    id: raw.id,
    name: raw.name,
    series: raw.series,
    releaseDate: raw.releaseDate,
    printedTotal: raw.printedTotal,
    ptcgoCode: raw.ptcgoCode ?? null,
    logoUrl: raw.images.logo,
    symbolUrl: raw.images.symbol,
  };
}

export function normalizeCard(raw: PokemonTcgCard, setId: string): CardRecord {
  return {
    id: raw.id,
    setId,
    number: raw.number,
    name: raw.name,
    rarity: raw.rarity ?? null,
    smallImageUrl: raw.images.small,
    largeImageUrl: raw.images.large,
  };
}
