import { describe, expect, it } from "vitest";
import type { AccountToken } from "../entities/account-token";
import type { AccountNotifier } from "../ports/account-notifier";
import {
  createAccountToken,
  createAccountTokenRepositoryFake,
  createTokenGeneratorFake,
  createUser,
} from "../test-support/user-fakes";
import { AccountTokenIssuer } from "./account-token-issuer";

const failingNotifier: AccountNotifier = {
  sendEmailVerification: async () => {
    throw new Error("provedor de e-mail fora do ar");
  },
  sendPasswordReset: async () => {
    throw new Error("provedor de e-mail fora do ar");
  },
};

function buildIssuer(notifier: AccountNotifier, tokens: AccountToken[] = []) {
  const tokenRepository = createAccountTokenRepositoryFake(tokens);
  return {
    issuer: new AccountTokenIssuer(tokenRepository, createTokenGeneratorFake(), notifier),
    tokenRepository,
  };
}

describe("AccountTokenIssuer", () => {
  // Esta é a regra que impede o vazamento de enumeração quando o envio está degradado.
  //
  // Os três fluxos que emitem token respondem sucesso para e-mail sem conta, de propósito. Se a
  // falha de entrega subisse, "sucesso" passaria a significar "e-mail desconhecido" e "erro" a
  // significar "e-mail conhecido" — denunciando exatamente o que o desenho esconde.
  it("does not propagate delivery failures on email verification", async () => {
    const { issuer } = buildIssuer(failingNotifier);

    await expect(issuer.issueEmailVerification(createUser())).resolves.toBeUndefined();
  });

  it("does not propagate delivery failures on password reset", async () => {
    const { issuer } = buildIssuer(failingNotifier);

    await expect(issuer.issuePasswordReset(createUser())).resolves.toBeUndefined();
  });

  it("still stores the token when delivery fails, so a retry can reuse the flow", async () => {
    const { issuer, tokenRepository } = buildIssuer(failingNotifier);

    await issuer.issueEmailVerification(createUser());

    expect(tokenRepository.tokens).toHaveLength(1);
    expect(tokenRepository.tokens[0]?.purpose).toBe("EMAIL_VERIFICATION");
  });

  it("respects the cooldown without issuing a second token", async () => {
    const recent = createAccountToken({ createdAt: new Date() });
    const { issuer, tokenRepository } = buildIssuer(failingNotifier, [recent]);

    await issuer.issueEmailVerification(createUser());

    expect(tokenRepository.tokens).toHaveLength(1);
    expect(tokenRepository.tokens[0]?.id).toBe("token-1");
  });
});
