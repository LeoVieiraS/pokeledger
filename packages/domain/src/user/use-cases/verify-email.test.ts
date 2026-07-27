import { describe, expect, it } from "vitest";
import { InvalidTokenError } from "../../errors";
import {
  createAccountToken,
  createAccountTokenRepositoryFake,
  createTokenGeneratorFake,
  createUser,
  createUserRepositoryFake,
} from "../test-support/user-fakes";
import { VerifyEmail } from "./verify-email";

function buildUseCase(user = createUser(), tokens = [createAccountToken()]) {
  const userRepository = createUserRepositoryFake([user]);
  const tokenRepository = createAccountTokenRepositoryFake(tokens);
  const tokenGenerator = createTokenGeneratorFake();

  return {
    useCase: new VerifyEmail(userRepository, tokenRepository, tokenGenerator),
    userRepository,
    tokenRepository,
  };
}

describe("VerifyEmail", () => {
  it("marks the account as verified and consumes the token", async () => {
    const { useCase, tokenRepository } = buildUseCase();

    const result = await useCase.execute({ token: "token-1" });

    expect(result.emailVerifiedAt).toBeInstanceOf(Date);
    expect(tokenRepository.tokens[0]?.consumedAt).toBeInstanceOf(Date);
  });

  it("rejects an unknown token", async () => {
    const { useCase } = buildUseCase();

    await expect(useCase.execute({ token: "nao-existe" })).rejects.toThrow(InvalidTokenError);
  });

  it("rejects an expired token", async () => {
    const { useCase } = buildUseCase(createUser(), [
      createAccountToken({ expiresAt: new Date(Date.now() - 1_000) }),
    ]);

    await expect(useCase.execute({ token: "token-1" })).rejects.toThrow(/expirou/);
  });

  it("rejects a token that was already used while the account is still unverified", async () => {
    const { useCase } = buildUseCase(createUser(), [
      createAccountToken({ consumedAt: new Date() }),
    ]);

    await expect(useCase.execute({ token: "token-1" })).rejects.toThrow(/já foi utilizado/);
  });

  // Clientes de e-mail fazem pré-fetch de links e usuários clicam duas vezes: o segundo clique
  // precisa mostrar sucesso, não um erro assustador numa conta que já está ativa.
  it("is idempotent when the account is already verified", async () => {
    const verifiedUser = createUser({ emailVerifiedAt: new Date("2026-02-02T00:00:00Z") });
    const { useCase } = buildUseCase(verifiedUser, [createAccountToken({ consumedAt: new Date() })]);

    const result = await useCase.execute({ token: "token-1" });

    expect(result.emailVerifiedAt).toEqual(new Date("2026-02-02T00:00:00Z"));
  });

  // A tabela de tokens é única e discriminada por `purpose`. Se a busca não filtrasse por ele, um
  // link de redefinição de senha ativaria a conta.
  it("does not accept a password reset token", async () => {
    const { useCase, userRepository } = buildUseCase(createUser(), [
      createAccountToken({ purpose: "PASSWORD_RESET" }),
    ]);

    await expect(useCase.execute({ token: "token-1" })).rejects.toThrow(InvalidTokenError);
    expect(userRepository.users[0]?.emailVerifiedAt).toBeNull();
  });
});
