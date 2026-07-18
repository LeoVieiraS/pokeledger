import { requireUserId } from "@pokeledger/auth";
import type { CardVariant, RegisterUserInput } from "@pokeledger/domain";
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
    args: { cardId: string; variant: CardVariant },
    context: GraphQLContext,
  ) {
    const userId = requireUserId(context.userId);
    return context.useCases.incrementCollectionItem.execute({
      userId,
      cardId: args.cardId,
      variant: args.variant,
    });
  },

  decrementCard(
    _parent: unknown,
    args: { cardId: string; variant: CardVariant },
    context: GraphQLContext,
  ) {
    const userId = requireUserId(context.userId);
    return context.useCases.decrementCollectionItem.execute({
      userId,
      cardId: args.cardId,
      variant: args.variant,
    });
  },
};
