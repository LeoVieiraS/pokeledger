import { describe, expect, it } from "vitest";
import { ValidationError } from "../../errors";
import type { AccountToken } from "../entities/account-token";
import { AccountTokenIssuer } from "../services/account-token-issuer";
import {
  createAccountNotifierFake,
  createAccountToken,
  createAccountTokenRepositoryFake,
  createTokenGeneratorFake,
  createUser,
  createUserRepositoryFake,
} from "../test-support/user-fakes";
import { ResendEmailVerification } from "./resend-email-verification";

function buildUseCase(users = [createUser()], tokens: AccountToken[] = []) {
  const userRepository = createUserRepositoryFake(users);
  const tokenRepository = createAccountTokenRepositoryFake(tokens);
  const notifier = createAccountNotifierFake();
  const issuer = new AccountTokenIssuer(tokenRepository, createTokenGeneratorFake(), notifier);

  return {
    useCase: new ResendEmailVerification(userRepository, issuer),
    tokenRepository,
    notifier,
  };
}

describe("ResendEmailVerification", () => {
  it("issues a new token and emails it for a pending account", async () => {
    const { useCase, notifier } = buildUseCase();

    await useCase.execute({ email: "ash@kanto.com" });

    expect(notifier.sent).toHaveLength(1);
    expect(notifier.sent[0]?.kind).toBe("EMAIL_VERIFICATION");
  });

  it("invalidates the previous pending token so only the newest link works", async () => {
    const oldToken = createAccountToken({
      createdAt: new Date(Date.now() - 10 * 60_000),
      tokenHash: "hashed-token:antigo",
    });
    const { useCase, tokenRepository } = buildUseCase([createUser()], [oldToken]);

    await useCase.execute({ email: "ash@kanto.com" });

    expect(tokenRepository.tokens.some((t) => t.tokenHash === "hashed-token:antigo")).toBe(false);
    expect(tokenRepository.tokens).toHaveLength(1);
  });

  // As três asserções abaixo são a mesma regra: a resposta não pode diferenciar os casos, senão o
  // formulário vira um verificador de quais e-mails têm conta.
  it("resolves silently for an unknown email", async () => {
    const { useCase, notifier } = buildUseCase([]);

    await expect(useCase.execute({ email: "ninguem@kanto.com" })).resolves.toBeUndefined();
    expect(notifier.sent).toHaveLength(0);
  });

  it("resolves silently when the account is already verified", async () => {
    const { useCase, notifier } = buildUseCase([createUser({ emailVerifiedAt: new Date() })]);

    await expect(useCase.execute({ email: "ash@kanto.com" })).resolves.toBeUndefined();
    expect(notifier.sent).toHaveLength(0);
  });

  it("resolves silently while inside the cooldown window", async () => {
    const recent = createAccountToken({ createdAt: new Date() });
    const { useCase, notifier } = buildUseCase([createUser()], [recent]);

    await expect(useCase.execute({ email: "ash@kanto.com" })).resolves.toBeUndefined();
    expect(notifier.sent).toHaveLength(0);
  });

  it("rejects a malformed email", async () => {
    const { useCase } = buildUseCase();

    await expect(useCase.execute({ email: "nao-e-email" })).rejects.toThrow(ValidationError);
  });
});
