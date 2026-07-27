export const typeDefs = /* GraphQL */ `
  type Query {
    me: User
    dashboard: DashboardStats!
    collections: [CollectionProgress!]!
    portfolio(setId: ID!): PortfolioSet!
  }

  type Mutation {
    register(input: RegisterInput!): RegisterPayload!
    verifyEmail(token: String!): User!
    """
    Sempre retorna true, inclusive para e-mails sem conta: diferenciar as respostas transformaria
    a mutation num verificador de quais endereços estão cadastrados.
    """
    resendVerificationEmail(email: String!): Boolean!
    "Sempre retorna true — mesma proteção de resendVerificationEmail."
    requestPasswordReset(email: String!): Boolean!
    resetPassword(input: ResetPasswordInput!): User!
    incrementCard(cardId: ID!, variant: String!): CollectionItem!
    decrementCard(cardId: ID!, variant: String!): CollectionItem!
  }

  type User {
    id: ID!
    email: String!
    name: String!
    "Nulo enquanto a conta não confirmou o e-mail. Contas não confirmadas não autenticam."
    emailVerifiedAt: String
  }

  input RegisterInput {
    email: String!
    name: String!
    password: String!
  }

  input ResetPasswordInput {
    token: String!
    password: String!
  }

  """
  O cadastro não autentica ninguém — o acesso só vem depois da confirmação por e-mail. Por isso
  este payload não se chama AuthPayload.
  """
  type RegisterPayload {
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
