import { describe, expect, it } from "vitest";
import { ConflictError, ValidationError } from "../../errors";
import type { User } from "../entities/user";
import type { PasswordHasher } from "../ports/password-hasher";
import type { CreateUserData, UserRepository } from "../ports/user-repository";
import { RegisterUser } from "./register-user";

function buildUserRepository(existing: User[] = []): UserRepository {
  const users = [...existing];

  return {
    findByEmail: async (email) => users.find((user) => user.email === email) ?? null,
    findById: async (id) => users.find((user) => user.id === id) ?? null,
    create: async (data: CreateUserData): Promise<User> => {
      const user: User = { id: `user-${users.length + 1}`, createdAt: new Date(), ...data };
      users.push(user);
      return user;
    },
  };
}

const passwordHasher: PasswordHasher = {
  hash: async (plain) => `hashed:${plain}`,
  verify: async (plain, hash) => hash === `hashed:${plain}`,
};

describe("RegisterUser", () => {
  it("creates a new user with a hashed password and no password leaked", async () => {
    const useCase = new RegisterUser(buildUserRepository(), passwordHasher);

    const result = await useCase.execute({
      email: "Ash@Kanto.com",
      name: "Ash Ketchum",
      password: "pikachu123",
    });

    expect(result.email).toBe("ash@kanto.com");
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("rejects a duplicate email", async () => {
    const existingUser: User = {
      id: "user-1",
      email: "ash@kanto.com",
      name: "Ash",
      passwordHash: "hashed:old",
      createdAt: new Date(),
    };

    const useCase = new RegisterUser(buildUserRepository([existingUser]), passwordHasher);

    await expect(
      useCase.execute({ email: "ash@kanto.com", name: "Ash", password: "pikachu123" }),
    ).rejects.toThrow(ConflictError);
  });

  it("rejects a password that is too short", async () => {
    const useCase = new RegisterUser(buildUserRepository(), passwordHasher);

    await expect(
      useCase.execute({ email: "misty@cerulean.com", name: "Misty", password: "short" }),
    ).rejects.toThrow(ValidationError);
  });
});
