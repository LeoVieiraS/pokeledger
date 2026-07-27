import { requireUserId } from "@pokeledger/auth";
import type { CardVariant, RegisterUserInput, ResetPasswordInput } from "@pokeledger/domain";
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

  verifyEmail(_parent: unknown, args: { token: string }, context: GraphQLContext) {
    return context.useCases.verifyEmail.execute({ token: args.token });
  },

  // As duas mutations abaixo retornam `true` incondicionalmente. O valor não carrega informação —
  // é justamente o contrato que impede o formulário de revelar quais e-mails têm conta.
  async resendVerificationEmail(
    _parent: unknown,
    args: { email: string },
    context: GraphQLContext,
  ) {
    await context.useCases.resendEmailVerification.execute({ email: args.email });
    return true;
  },

  async requestPasswordReset(_parent: unknown, args: { email: string }, context: GraphQLContext) {
    await context.useCases.requestPasswordReset.execute({ email: args.email });
    return true;
  },

  resetPassword(
    _parent: unknown,
    args: { input: ResetPasswordInput },
    context: GraphQLContext,
  ) {
    return context.useCases.resetPassword.execute(args.input);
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
