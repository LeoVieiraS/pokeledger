import { requireUserId } from "@pokemanager/auth";
import type { RegisterUserInput } from "@pokemanager/domain";
import type { GraphQLContext } from "../context";

export const Mutation = {
  async register(
    _parent: unknown,
    args: { input: RegisterUserInput },
    context: GraphQLContext,
  ) {
    const user = await context.useCases.registerUser.execute(args.input);
    return { user };
  },

  incrementCard(
    _parent: unknown,
    args: { cardId: string },
    context: GraphQLContext,
  ) {
    const userId = requireUserId(context.userId);
    return context.useCases.incrementCollectionItem.execute({ userId, cardId: args.cardId });
  },

  decrementCard(
    _parent: unknown,
    args: { cardId: string },
    context: GraphQLContext,
  ) {
    const userId = requireUserId(context.userId);
    return context.useCases.decrementCollectionItem.execute({ userId, cardId: args.cardId });
  },
};
