import type { AccountToken } from "../entities/account-token";
import type { User } from "../entities/user";
import type { AccountNotification, AccountNotifier } from "../ports/account-notifier";
import type {
  AccountTokenRepository,
  CreateAccountTokenData,
} from "../ports/account-token-repository";
import type { PasswordHasher } from "../ports/password-hasher";
import type { TokenGenerator } from "../ports/token-generator";
import type { CreateUserData, UserRepository } from "../ports/user-repository";
import type { AccountTokenPurpose } from "../value-objects/account-token-purpose";

/**
 * Dublês em memória compartilhados pelos testes de usuário.
 *
 * Vive em `test-support/` (fora do padrão `*.test.ts` que o vitest coleta) porque cinco suítes
 * precisam dos mesmos quatro fakes — mantê-los inline em cada arquivo garantiria que divergissem.
 */

export function createUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "ash@kanto.com",
    name: "Ash Ketchum",
    passwordHash: "hashed:pikachu123",
    emailVerifiedAt: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

export interface UserRepositoryFake extends UserRepository {
  readonly users: User[];
}

export function createUserRepositoryFake(existing: User[] = []): UserRepositoryFake {
  const users = [...existing];

  const replace = (userId: string, patch: Partial<User>): User => {
    const index = users.findIndex((user) => user.id === userId);
    const current = users[index];

    if (!current) {
      throw new Error(`Fake: usuário ${userId} não existe`);
    }

    const updated: User = { ...current, ...patch };
    users[index] = updated;
    return updated;
  };

  return {
    users,
    findByEmail: async (email) => users.find((user) => user.email === email) ?? null,
    findById: async (id) => users.find((user) => user.id === id) ?? null,
    create: async (data: CreateUserData) => {
      const user: User = {
        id: `user-${users.length + 1}`,
        emailVerifiedAt: null,
        createdAt: new Date(),
        ...data,
      };
      users.push(user);
      return user;
    },
    markEmailVerified: async (userId, verifiedAt) => replace(userId, { emailVerifiedAt: verifiedAt }),
    updatePasswordHash: async (userId, passwordHash) => replace(userId, { passwordHash }),
  };
}

export interface AccountTokenRepositoryFake extends AccountTokenRepository {
  readonly tokens: AccountToken[];
}

export function createAccountTokenRepositoryFake(
  existing: AccountToken[] = [],
): AccountTokenRepositoryFake {
  const tokens = [...existing];

  return {
    tokens,
    create: async (data: CreateAccountTokenData) => {
      const token: AccountToken = {
        id: `token-${tokens.length + 1}`,
        consumedAt: null,
        createdAt: new Date(),
        ...data,
      };
      tokens.push(token);
      return token;
    },
    // Espelha o `where` do Prisma: a finalidade faz parte da busca, e não de uma conferência
    // posterior. É isso que os testes de confusão de propósito exercitam.
    findByHash: async (tokenHash, purpose) =>
      tokens.find((token) => token.tokenHash === tokenHash && token.purpose === purpose) ?? null,
    findLatest: async (userId, purpose) =>
      [...tokens]
        .filter((token) => token.userId === userId && token.purpose === purpose)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? null,
    consume: async (id, consumedAt) => {
      const index = tokens.findIndex((token) => token.id === id);
      const current = tokens[index];

      // Espelha o `updateMany` condicional do Prisma: só o primeiro a chegar consome.
      if (!current || current.consumedAt !== null) {
        return false;
      }

      tokens[index] = { ...current, consumedAt };
      return true;
    },
    deleteOutstanding: async (userId, purpose) => {
      for (let index = tokens.length - 1; index >= 0; index -= 1) {
        const token = tokens[index];

        if (token?.userId === userId && token.purpose === purpose && token.consumedAt === null) {
          tokens.splice(index, 1);
        }
      }
    },
  };
}

export interface TokenGeneratorFake extends TokenGenerator {
  readonly issued: string[];
}

/** Gera `token-1`, `token-2`... para que os testes possam prever o valor emitido. */
export function createTokenGeneratorFake(): TokenGeneratorFake {
  const issued: string[] = [];

  return {
    issued,
    generate: () => {
      const token = `token-${issued.length + 1}`;
      issued.push(token);
      return token;
    },
    hash: (token) => `hashed-token:${token}`,
  };
}

export interface SentNotification extends AccountNotification {
  readonly kind: "EMAIL_VERIFICATION" | "PASSWORD_RESET";
}

export interface AccountNotifierFake extends AccountNotifier {
  readonly sent: SentNotification[];
}

export function createAccountNotifierFake(): AccountNotifierFake {
  const sent: SentNotification[] = [];

  return {
    sent,
    sendEmailVerification: async (notification) => {
      sent.push({ ...notification, kind: "EMAIL_VERIFICATION" });
    },
    sendPasswordReset: async (notification) => {
      sent.push({ ...notification, kind: "PASSWORD_RESET" });
    },
  };
}

export const passwordHasherFake: PasswordHasher = {
  hash: async (plain) => `hashed:${plain}`,
  verify: async (plain, hash) => hash === `hashed:${plain}`,
};

/** Atalho para montar um token já persistido, usado nos casos de expiração e reuso. */
export function createAccountToken(overrides: Partial<AccountToken> = {}): AccountToken {
  const purpose: AccountTokenPurpose = overrides.purpose ?? "EMAIL_VERIFICATION";

  return {
    id: "token-1",
    userId: "user-1",
    purpose,
    tokenHash: "hashed-token:token-1",
    expiresAt: new Date(Date.now() + 3_600_000),
    consumedAt: null,
    createdAt: new Date(),
    ...overrides,
  };
}
