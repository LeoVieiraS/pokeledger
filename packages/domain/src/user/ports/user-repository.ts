import type { User } from "../entities/user";

export interface CreateUserData {
  readonly email: string;
  readonly name: string;
  readonly passwordHash: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  /** Lança `ConflictError` se o e-mail já estiver em uso. */
  create(data: CreateUserData): Promise<User>;
  markEmailVerified(userId: string, verifiedAt: Date): Promise<User>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<User>;
}
