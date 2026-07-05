import type { Card } from "@pokeledger/domain";

export const CardResolver = {
  smallImageUrl: (parent: Card) => parent.images.small,
  largeImageUrl: (parent: Card) => parent.images.large,
};
