import { EmailNotVerifiedError } from "@pokeledger/domain";
import type { PasswordHasher, User, UserRepository } from "@pokeledger/domain";
import { describe, expect, it } from "vitest";
import { verifyCredentials } from "./verify-credentials";

function createUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "ash@kanto.com",
    name: "Ash Ketchum",
    passwordHash: "hashed:pikachu123",
    emailVerifiedAt: new Date("2026-01-02T00:00:00Z"),
    createdAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

const passwordHasher: PasswordHasher = {
  hash: async (plain) => `hashed:${plain}`,
  verify: async (plain, hash) => hash === `hashed:${plain}`,
};

function buildUserRepository(users: User[]): UserRepository {
  return {
    findByEmail: async (email) => users.find((user) => user.email === email) ?? null,
    findById: async (id) => users.find((user) => user.id === id) ?? null,
    create: async () => {
      throw new Error("não usado neste teste");
    },
    markEmailVerified: async () => {
      throw new Error("não usado neste teste");
    },
    updatePasswordHash: async () => {
      throw new Error("não usado neste teste");
    },
  };
}

function getAuthorize(users: User[]) {
  const deps = { userRepository: buildUserRepository(users), passwordHasher };
  return (credentials: unknown) => verifyCredentials(deps, credentials);
}

describe("verifyCredentials", () => {
  it("returns the user for valid credentials on a verified account", async () => {
    const authorize = getAuthorize([createUser()]);

    await expect(authorize({ email: "ash@kanto.com", password: "pikachu123" })).resolves.toEqual({
      id: "user-1",
      email: "ash@kanto.com",
      name: "Ash Ketchum",
    });
  });

  it("returns null for a wrong password", async () => {
    const authorize = getAuthorize([createUser()]);

    await expect(authorize({ email: "ash@kanto.com", password: "errada123" })).resolves.toBeNull();
  });

  it("returns null for an unknown email", async () => {
    const authorize = getAuthorize([]);

    await expect(authorize({ email: "ninguem@kanto.com", password: "pikachu123" })).resolves.toBeNull();
  });

  it("refuses to sign in an account that has not confirmed its email", async () => {
    const authorize = getAuthorize([createUser({ emailVerifiedAt: null })]);

    await expect(authorize({ email: "ash@kanto.com", password: "pikachu123" })).rejects.toThrow(
      EmailNotVerifiedError,
    );
  });

  // A ordem importa: se a conta pendente fosse rejeitada ANTES da senha ser conferida, qualquer
  // pessoa descobriria quais e-mails têm cadastro pendente só chutando senhas.
  it("does not reveal a pending account to someone who does not know the password", async () => {
    const authorize = getAuthorize([createUser({ emailVerifiedAt: null })]);

    await expect(authorize({ email: "ash@kanto.com", password: "errada123" })).resolves.toBeNull();
  });

  it("normalizes the email the same way registration does", async () => {
    const authorize = getAuthorize([createUser()]);

    await expect(
      authorize({ email: "  Ash@Kanto.COM  ", password: "pikachu123" }),
    ).resolves.toMatchObject({ id: "user-1" });
  });

  it("returns null for malformed credentials", async () => {
    const authorize = getAuthorize([createUser()]);

    await expect(authorize({ email: "nao-e-email", password: "" })).resolves.toBeNull();
  });
});
