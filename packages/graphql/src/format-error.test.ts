import {
  ConflictError,
  DomainError,
  EmailNotVerifiedError,
  InvalidTokenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@pokeledger/domain";
import { GraphQLError } from "graphql";
import { describe, expect, it } from "vitest";
import { maskError } from "./format-error";

const MASK = "Erro inesperado";

function codeOf(error: unknown): unknown {
  return (maskError(error, MASK, false) as GraphQLError).extensions?.code;
}

function messageOf(error: unknown): string {
  return (maskError(error, MASK, false) as GraphQLError).message;
}

describe("maskError", () => {
  // Esta tabela é o contrato entre o domínio e a interface. Um erro de domínio que não aparece
  // aqui cai no fallback e chega ao usuário como "erro inesperado" — foi exatamente esse o risco
  // ao introduzir InvalidTokenError e EmailNotVerifiedError.
  it.each([
    [new ValidationError("x"), "BAD_USER_INPUT"],
    [new NotFoundError("x"), "NOT_FOUND"],
    [new ConflictError("x"), "CONFLICT"],
    [new UnauthorizedError("x"), "UNAUTHENTICATED"],
    [new InvalidTokenError("x"), "INVALID_TOKEN"],
    [new EmailNotVerifiedError("x"), "EMAIL_NOT_VERIFIED"],
  ])("maps %s to its own code", (error, expected) => {
    expect(codeOf(error)).toBe(expected);
  });

  it("preserves the domain message so the UI can show it", () => {
    expect(messageOf(new InvalidTokenError("Este link expirou"))).toBe("Este link expirou");
    expect(messageOf(new EmailNotVerifiedError("Confirme seu e-mail"))).toBe("Confirme seu e-mail");
  });

  it("unwraps a domain error nested in a GraphQLError", () => {
    const wrapped = new GraphQLError("wrapper", {
      originalError: new InvalidTokenError("Este link expirou"),
    });

    expect(codeOf(wrapped)).toBe("INVALID_TOKEN");
  });

  it("masks anything that is not a mapped domain error", () => {
    expect(codeOf(new Error("detalhe interno"))).toBe("INTERNAL_SERVER_ERROR");
    expect(messageOf(new Error("detalhe interno"))).toBe(MASK);
  });

  // Uma subclasse nova de DomainError é mascarada até ganhar seu branch. O teste existe para
  // documentar esse comportamento — não é um bug, é o motivo de o arquivo precisar ser editado.
  it("masks an unmapped DomainError subclass", () => {
    class FutureError extends DomainError {}

    expect(codeOf(new FutureError("detalhe"))).toBe("INTERNAL_SERVER_ERROR");
    expect(messageOf(new FutureError("detalhe"))).toBe(MASK);
  });
});
