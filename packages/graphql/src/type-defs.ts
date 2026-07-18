export const typeDefs = /* GraphQL */ `
  type Query {
    me: User
    dashboard: DashboardStats!
    collections: [CollectionProgress!]!
    portfolio(setId: ID!): PortfolioSet!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    incrementCard(cardId: ID!, variant: String!): CollectionItem!
    decrementCard(cardId: ID!, variant: String!): CollectionItem!
  }

  type User {
    id: ID!
    email: String!
    name: String!
  }

  input RegisterInput {
    email: String!
    name: String!
    password: String!
  }

  type AuthPayload {
    user: User!
  }

  type CardSet {
    id: ID!
    name: String!
    series: String!
    releaseDate: String!
    printedTotal: Int!
    ptcgoCode: String
    logoUrl: String!
    symbolUrl: String!
  }

  type Card {
    id: ID!
    setId: ID!
    number: String!
    name: String!
    rarity: String
    variants: [String!]!
    smallImageUrl: String!
    largeImageUrl: String!
  }

  type CollectionProgress {
    set: CardSet!
    ownedCount: Int!
    totalCount: Int!
    missingCount: Int!
  }

  type DashboardStats {
    totalCardsOwned: Int!
    totalCardsAvailable: Int!
    collectionsInProgress: [CollectionProgress!]!
  }

  type PortfolioCard {
    card: Card!
    variant: String!
    label: String!
    quantity: Int!
  }

  type PortfolioSet {
    set: CardSet!
    cards: [PortfolioCard!]!
  }

  type CollectionItem {
    cardId: ID!
    variant: String!
    quantity: Int!
  }
`;
