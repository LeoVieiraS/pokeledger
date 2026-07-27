import { describe, expect, it } from "vitest";
import { InvalidTokenError, ValidationError } from "../../errors";
import {
  createAccountToken,
  createAccountTokenRepositoryFake,
  createTokenGeneratorFake,
  createUser,
  createUserRepositoryFake,
  passwordHasherFake,
} from "../test-support/user-fakes";
import { ResetPassword } from "./reset-password";

function buildUseCase(
  user = createUser({ emailVerifiedAt: new Date() }),
  tokens = [createAccountToken({ purpose: "PASSWORD_RESET" })],
) {
  const userRepository = createUserRepositoryFake([user]);
  const tokenRepository = createAccountTokenRepositoryFake(tokens);
  const tokenGenerator = createTokenGeneratorFake();

  return {
    useCase: new ResetPassword(userRepository, tokenRepository, tokenGenerator, passwordHasherFake),
    userRepository,
    tokenRepository,
  };
}

describe("ResetPassword", () => {
  it("replaces the password hash and consumes the token", async () => {
    const { useCase, userRepository, tokenRepository } = buildUseCase();

    await useCase.execute({ token: "token-1", password: "novaSenha123" });

    expect(userRepository.users[0]?.passwordHash).toBe("hashed:novaSenha123");
    expect(tokenRepository.tokens[0]?.consumedAt).toBeInstanceOf(Date);
  });

  it("rejects reusing the same token", async () => {
    const { useCase } = buildUseCase();

    await useCase.execute({ token: "token-1", password: "novaSenha123" });

    await expect(useCase.execute({ token: "token-1", password: "outraSenha123" })).rejects.toThrow(
      InvalidTokenError,
    );
  });

  it("rejects an expired token", async () => {
    const { useCase } = buildUseCase(createUser({ emailVerifiedAt: new Date() }), [
      createAccountToken({ purpose: "PASSWORD_RESET", expiresAt: new Date(Date.now() - 1_000) }),
    ]);

    await expect(useCase.execute({ token: "token-1", password: "novaSenha123" })).rejects.toThrow(
      InvalidTokenError,
    );
  });

  it("rejects a password that is too short", async () => {
    const { useCase } = buildUseCase();

    await expect(useCase.execute({ token: "token-1", password: "curta" })).rejects.toThrow(
      ValidationError,
    );
  });

  // Espelho do teste em verify-email: nenhum dos dois tipos de token serve para o outro fluxo.
  it("does not accept an email verification token", async () => {
    const { useCase, userRepository } = buildUseCase(createUser({ emailVerifiedAt: new Date() }), [
      createAccountToken({ purpose: "EMAIL_VERIFICATION" }),
    ]);

    await expect(useCase.execute({ token: "token-1", password: "novaSenha123" })).rejects.toThrow(
      InvalidTokenError,
    );
    expect(userRepository.users[0]?.passwordHash).toBe("hashed:pikachu123");
  });

  // Concluir a redefinição prova controle da caixa de entrada — a mesma prova que a confirmação de
  // cadastro exige. Sem isto, quem nunca confirmou e esqueceu a senha ficaria travado.
  it("also verifies an account that had never confirmed its email", async () => {
    const { useCase, userRepository } = buildUseCase(createUser({ emailVerifiedAt: null }), [
      createAccountToken({ purpose: "PASSWORD_RESET" }),
    ]);

    const result = await useCase.execute({ token: "token-1", password: "novaSenha123" });

    expect(result.emailVerifiedAt).toBeInstanceOf(Date);
    expect(userRepository.users[0]?.emailVerifiedAt).toBeInstanceOf(Date);
  });

  it("clears any other pending token for the account", async () => {
    const { useCase, tokenRepository } = buildUseCase(createUser({ emailVerifiedAt: new Date() }), [
      createAccountToken({ purpose: "PASSWORD_RESET" }),
      createAccountToken({
        id: "token-2",
        purpose: "EMAIL_VERIFICATION",
        tokenHash: "hashed-token:token-2",
      }),
    ]);

    await useCase.execute({ token: "token-1", password: "novaSenha123" });

    expect(tokenRepository.tokens.some((token) => token.id === "token-2")).toBe(false);
  });
});
