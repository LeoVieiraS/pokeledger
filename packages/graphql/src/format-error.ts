import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@pokemanager/domain";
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

  return new GraphQLError(message, { extensions: { code: "INTERNAL_SERVER_ERROR" } });
};
