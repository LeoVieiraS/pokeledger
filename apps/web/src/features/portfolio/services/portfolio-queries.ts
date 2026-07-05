import { graphqlClient } from "@/lib/graphql-client";

export interface CardSetDTO {
  id: string;
  name: string;
  series: string;
  releaseDate: string;
  printedTotal: number;
  logoUrl: string;
  symbolUrl: string;
}

export interface CardDTO {
  id: string;
  setId: string;
  number: string;
  name: string;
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
        quantity
        card {
          id
          setId
          number
          name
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
  mutation IncrementCard($cardId: ID!) {
    incrementCard(cardId: $cardId) {
      cardId
      quantity
    }
  }
`;

const DECREMENT_CARD_MUTATION = /* GraphQL */ `
  mutation DecrementCard($cardId: ID!) {
    decrementCard(cardId: $cardId) {
      cardId
      quantity
    }
  }
`;

export interface CollectionItemDTO {
  cardId: string;
  quantity: number;
}

export async function incrementCard(cardId: string): Promise<{ incrementCard: CollectionItemDTO }> {
  return graphqlClient.request(INCREMENT_CARD_MUTATION, { cardId });
}

export async function decrementCard(cardId: string): Promise<{ decrementCard: CollectionItemDTO }> {
  return graphqlClient.request(DECREMENT_CARD_MUTATION, { cardId });
}
