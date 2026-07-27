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
import { RequestPasswordReset } from "./request-password-reset";

function buildUseCase(users = [createUser({ emailVerifiedAt: new Date() })], tokens: AccountToken[] = []) {
  const userRepository = createUserRepositoryFake(users);
  const tokenRepository = createAccountTokenRepositoryFake(tokens);
  const notifier = createAccountNotifierFake();
  const issuer = new AccountTokenIssuer(tokenRepository, createTokenGeneratorFake(), notifier);

  return { useCase: new RequestPasswordReset(userRepository, issuer), tokenRepository, notifier };
}

describe("RequestPasswordReset", () => {
  it("issues a reset token and emails it", async () => {
    const { useCase, tokenRepository, notifier } = buildUseCase();

    await useCase.execute({ email: "ash@kanto.com" });

    expect(tokenRepository.tokens[0]?.purpose).toBe("PASSWORD_RESET");
    expect(notifier.sent[0]?.kind).toBe("PASSWORD_RESET");
  });

  // Não diferenciar do caso feliz é o que impede o formulário de revelar quem tem conta.
  it("resolves silently for an unknown email", async () => {
    const { useCase, notifier } = buildUseCase([]);

    await expect(useCase.execute({ email: "ninguem@kanto.com" })).resolves.toBeUndefined();
    expect(notifier.sent).toHaveLength(0);
  });

  // Conta pendente também recebe: concluir a redefinição confirma o e-mail (ver ResetPassword),
  // então quem se cadastrou, não confirmou e esqueceu a senha consegue sair do impasse.
  it("also serves an account that has not verified its email yet", async () => {
    const { useCase, notifier } = buildUseCase([createUser({ emailVerifiedAt: null })]);

    await useCase.execute({ email: "ash@kanto.com" });

    expect(notifier.sent).toHaveLength(1);
  });

  it("invalidates the previous pending reset token", async () => {
    const old = createAccountToken({
      purpose: "PASSWORD_RESET",
      tokenHash: "hashed-token:antigo",
      createdAt: new Date(Date.now() - 10 * 60_000),
    });
    const { useCase, tokenRepository } = buildUseCase(
      [createUser({ emailVerifiedAt: new Date() })],
      [old],
    );

    await useCase.execute({ email: "ash@kanto.com" });

    expect(tokenRepository.tokens.some((t) => t.tokenHash === "hashed-token:antigo")).toBe(false);
  });

  it("respects the cooldown without revealing it", async () => {
    const recent = createAccountToken({ purpose: "PASSWORD_RESET", createdAt: new Date() });
    const { useCase, notifier } = buildUseCase(
      [createUser({ emailVerifiedAt: new Date() })],
      [recent],
    );

    await expect(useCase.execute({ email: "ash@kanto.com" })).resolves.toBeUndefined();
    expect(notifier.sent).toHaveLength(0);
  });

  it("rejects a malformed email", async () => {
    const { useCase } = buildUseCase();

    await expect(useCase.execute({ email: "nao-e-email" })).rejects.toThrow(ValidationError);
  });
});
