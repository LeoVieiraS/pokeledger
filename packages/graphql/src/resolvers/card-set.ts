import type { CardSet } from "@pokemanager/domain";

export const CardSetResolver = {
  logoUrl: (parent: CardSet) => parent.images.logo,
  symbolUrl: (parent: CardSet) => parent.images.symbol,
};
