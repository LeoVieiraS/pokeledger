export interface User {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly passwordHash: string;
  /** `null` enquanto a conta não confirmou o e-mail. Contas não confirmadas não autenticam. */
  readonly emailVerifiedAt: Date | null;
  readonly createdAt: Date;
}

export type PublicUser = Omit<User, "passwordHash">;

export function isEmailVerified(user: User): boolean {
  return user.emailVerifiedAt !== null;
}

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}
