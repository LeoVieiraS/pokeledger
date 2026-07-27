import { describe, expect, it } from "vitest";
import { ConflictError, ValidationError } from "../../errors";
import { AccountTokenIssuer } from "../services/account-token-issuer";
import {
  createAccountNotifierFake,
  createAccountTokenRepositoryFake,
  createTokenGeneratorFake,
  createUser,
  createUserRepositoryFake,
  passwordHasherFake,
} from "../test-support/user-fakes";
import { RegisterUser } from "./register-user";

function buildUseCase(existingUsers = createUserRepositoryFake()) {
  const tokenRepository = createAccountTokenRepositoryFake();
  const tokenGenerator = createTokenGeneratorFake();
  const notifier = createAccountNotifierFake();
  const issuer = new AccountTokenIssuer(tokenRepository, tokenGenerator, notifier);

  return {
    useCase: new RegisterUser(existingUsers, passwordHasherFake, issuer),
    userRepository: existingUsers,
    tokenRepository,
    notifier,
  };
}

describe("RegisterUser", () => {
  it("creates a new user with a hashed password and no password leaked", async () => {
    const { useCase } = buildUseCase();

    const result = await useCase.execute({
      email: "Ash@Kanto.com",
      name: "Ash Ketchum",
      password: "pikachu123",
    });

    expect(result.email).toBe("ash@kanto.com");
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("rejects a duplicate email", async () => {
    const users = createUserRepositoryFake([createUser({ email: "ash@kanto.com" })]);
    const { useCase } = buildUseCase(users);

    await expect(
      useCase.execute({ email: "ash@kanto.com", name: "Ash", password: "pikachu123" }),
    ).rejects.toThrow(ConflictError);
  });

  it("rejects a password that is too short", async () => {
    const { useCase } = buildUseCase();

    await expect(
      useCase.execute({ email: "misty@cerulean.com", name: "Misty", password: "short" }),
    ).rejects.toThrow(ValidationError);
  });

  it("leaves the account unverified so it cannot sign in yet", async () => {
    const { useCase } = buildUseCase();

    const result = await useCase.execute({
      email: "brock@pewter.com",
      name: "Brock",
      password: "onix12345",
    });

    expect(result.emailVerifiedAt).toBeNull();
  });

  it("issues a verification token and emails it", async () => {
    const { useCase, tokenRepository, notifier } = buildUseCase();

    await useCase.execute({ email: "brock@pewter.com", name: "Brock", password: "onix12345" });

    expect(tokenRepository.tokens).toHaveLength(1);
    expect(tokenRepository.tokens[0]?.purpose).toBe("EMAIL_VERIFICATION");
    expect(notifier.sent).toEqual([
      { kind: "EMAIL_VERIFICATION", to: "brock@pewter.com", name: "Brock", token: "token-1" },
    ]);
  });

  it("stores only the token hash, never the token itself", async () => {
    const { useCase, tokenRepository, notifier } = buildUseCase();

    await useCase.execute({ email: "brock@pewter.com", name: "Brock", password: "onix12345" });

    const emailedToken = notifier.sent[0]?.token;
    expect(tokenRepository.tokens[0]?.tokenHash).not.toBe(emailedToken);
    expect(tokenRepository.tokens[0]?.tokenHash).toBe(`hashed-token:${emailedToken}`);
  });

  // Entrega de e-mail falha na vida real: provedor fora do ar, rate limit, configuração errada.
  // Se isso derrubasse o cadastro, a conta ficaria criada mas inacessível — o usuário não
  // conseguiria entrar (pendente) nem se recadastrar ("e-mail já cadastrado").
  it("still creates the account when sending the email fails", async () => {
    const userRepository = createUserRepositoryFake();
    const tokenRepository = createAccountTokenRepositoryFake();
    const failingNotifier = {
      sendEmailVerification: async () => {
        throw new Error("provedor de e-mail fora do ar");
      },
      sendPasswordReset: async () => {},
    };
    const issuer = new AccountTokenIssuer(
      tokenRepository,
      createTokenGeneratorFake(),
      failingNotifier,
    );
    const useCase = new RegisterUser(userRepository, passwordHasherFake, issuer);

    const result = await useCase.execute({
      email: "brock@pewter.com",
      name: "Brock",
      password: "onix12345",
    });

    expect(result.email).toBe("brock@pewter.com");
    expect(userRepository.users).toHaveLength(1);
    // O token precisa existir para que o botão de reenvio tenha o que reemitir.
    expect(tokenRepository.tokens).toHaveLength(1);
  });
});
