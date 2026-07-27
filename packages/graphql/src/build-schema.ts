import { makeExecutableSchema } from "@graphql-tools/schema";
import { CardResolver } from "./resolvers/card";
import { CardSetResolver } from "./resolvers/card-set";
import { Mutation } from "./resolvers/mutation";
import { Query } from "./resolvers/query";
import { UserResolver } from "./resolvers/user";
import { typeDefs } from "./type-defs";

export const schema = makeExecutableSchema({
  typeDefs,
  resolvers: {
    Query,
    Mutation,
    CardSet: CardSetResolver,
    Card: CardResolver,
    User: UserResolver,
  },
});
