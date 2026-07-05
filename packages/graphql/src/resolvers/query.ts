import { requireUserId } from "@pokemanager/auth";
import type { GraphQLContext } from "../context";

export const Query = {
  me(_parent: unknown, _args: unknown, context: GraphQLContext) {
    if (!context.userId) {
      return null;
    }

    return { id: context.userId, email: context.userEmail, name: context.userName };
  },

  dashboard(_parent: unknown, _args: unknown, context: GraphQLContext) {
    const userId = requireUserId(context.userId);
    return context.useCases.getDashboardStats.execute(userId);
  },

  collections(_parent: unknown, _args: unknown, context: GraphQLContext) {
    const userId = requireUserId(context.userId);
    return context.useCases.listCollectionProgress.execute(userId);
  },

  portfolio(
    _parent: unknown,
    args: { setId: string },
    context: GraphQLContext,
  ) {
    const userId = requireUserId(context.userId);
    return context.useCases.getPortfolioSet.execute(userId, args.setId);
  },
};
