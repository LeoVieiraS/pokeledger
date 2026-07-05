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
}
