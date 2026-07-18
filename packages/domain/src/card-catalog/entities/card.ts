import type { CardVariant } from "../value-objects/card-variant";

export interface CardImages {
  readonly small: string;
  readonly large: string;
}

export interface Card {
  readonly id: string;
  readonly setId: string;
  readonly number: string;
  readonly name: string;
  readonly images: CardImages;
  readonly rarity: string | null;
  /** Versões de acabamento disponíveis, derivadas de `rarity`. */
  readonly variants: CardVariant[];
}
