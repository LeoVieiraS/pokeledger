import {
  ConflictError,
  EmailNotVerifiedError,
  InvalidTokenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@pokeledger/domain";
import { GraphQLError } from "graphql";
import type { MaskError } from "graphql-yoga";

export const maskError: MaskError = (error, message) => {
  const original = error instanceof GraphQLError ? error.originalError : error;

  if (original instanceof ValidationError) {
    return new GraphQLError(original.message, { extensions: { code: "BAD_USER_INPUT" } });
  }

  if (original instanceof NotFoundError) {
    return new GraphQLError(original.message, { extensions: { code: "NOT_FOUND" } });
  }

  if (original instanceof ConflictError) {
    return new GraphQLError(original.message, { extensions: { code: "CONFLICT" } });
  }

  if (original instanceof UnauthorizedError) {
    return new GraphQLError(original.message, { extensions: { code: "UNAUTHENTICATED" } });
  }

  if (original instanceof InvalidTokenError) {
    return new GraphQLError(original.message, { extensions: { code: "INVALID_TOKEN" } });
  }

  if (original instanceof EmailNotVerifiedError) {
    return new GraphQLError(original.message, { extensions: { code: "EMAIL_NOT_VERIFIED" } });
  }

  // Qualquer erro de domínio sem um branch acima cai aqui e tem a mensagem mascarada. É por isso
  // que adicionar uma subclasse de DomainError exige voltar neste arquivo: sem isso, "link
  // expirado" chega ao usuário como "erro inesperado".
  return new GraphQLError(message, { extensions: { code: "INTERNAL_SERVER_ERROR" } });
};
