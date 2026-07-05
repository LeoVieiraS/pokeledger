export interface CardSetImages {
  readonly logo: string;
  readonly symbol: string;
}

export interface CardSet {
  readonly id: string;
  readonly name: string;
  readonly series: string;
  readonly releaseDate: string;
  readonly printedTotal: number;
  readonly ptcgoCode?: string | null;
  readonly images: CardSetImages;
}
