import { graphqlClient } from "@/lib/graphql-client";

export interface CardSetDTO {
  id: string;
  name: string;
  series: string;
  releaseDate: string;
  printedTotal: number;
  ptcgoCode: string | null;
  logoUrl: string;
  symbolUrl: string;
}

export type CardVariant = "NORMAL" | "FOIL" | "REVERSE_FOIL";

export interface CardDTO {
  id: string;
  setId: string;
  number: string;
  name: string;
  rarity: string | null;
  variants: string[];
  smallImageUrl: string;
  largeImageUrl: string;
}

export interface CollectionProgressDTO {
  set: CardSetDTO;
  ownedCount: number;
  totalCount: number;
  missingCount: number;
}

export interface PortfolioCardDTO {
  card: CardDTO;
  variant: CardVariant;
  label: string;
  quantity: number;
}

export interface PortfolioSetDTO {
  set: CardSetDTO;
  cards: PortfolioCardDTO[];
}

const COLLECTIONS_QUERY = /* GraphQL */ `
  query Collections {
    collections {
      ownedCount
      totalCount
      missingCount
      set {
        id
        name
        series
        releaseDate
        printedTotal
        ptcgoCode
        logoUrl
        symbolUrl
      }
    }
  }
`;

export async function fetchCollections(): Promise<{ collections: CollectionProgressDTO[] }> {
  return graphqlClient.request(COLLECTIONS_QUERY);
}

const PORTFOLIO_QUERY = /* GraphQL */ `
  query Portfolio($setId: ID!) {
    portfolio(setId: $setId) {
      set {
        id
        name
        series
        releaseDate
        printedTotal
        logoUrl
        symbolUrl
      }
      cards {
        variant
        label
        quantity
        card {
          id
          setId
          number
          name
          rarity
          variants
          smallImageUrl
          largeImageUrl
        }
      }
    }
  }
`;

export async function fetchPortfolio(setId: string): Promise<{ portfolio: PortfolioSetDTO }> {
  return graphqlClient.request(PORTFOLIO_QUERY, { setId });
}

const INCREMENT_CARD_MUTATION = /* GraphQL */ `
  mutation IncrementCard($cardId: ID!, $variant: String!) {
    incrementCard(cardId: $cardId, variant: $variant) {
      cardId
      variant
      quantity
    }
  }
`;

const DECREMENT_CARD_MUTATION = /* GraphQL */ `
  mutation DecrementCard($cardId: ID!, $variant: String!) {
    decrementCard(cardId: $cardId, variant: $variant) {
      cardId
      variant
      quantity
    }
  }
`;

export interface CollectionItemDTO {
  cardId: string;
  variant: CardVariant;
  quantity: number;
}

export interface CardVariantInput {
  cardId: string;
  variant: CardVariant;
}

export async function incrementCard(
  input: CardVariantInput,
): Promise<{ incrementCard: CollectionItemDTO }> {
  return graphqlClient.request(INCREMENT_CARD_MUTATION, input);
}

export async function decrementCard(
  input: CardVariantInput,
): Promise<{ decrementCard: CollectionItemDTO }> {
  return graphqlClient.request(DECREMENT_CARD_MUTATION, input);
}
