import type { AccountTokenPurpose } from "../value-objects/account-token-purpose";

/**
 * Token de uso único enviado por e-mail.
 *
 * Note que a entidade guarda apenas o `tokenHash`: o valor em texto puro existe durante a emissão
 * e vai para dentro do e-mail, mas nunca é persistido nem logado. Quem tem o token consegue provar
 * posse recalculando o hash; quem tem só o banco, não.
 */
export interface AccountToken {
  readonly id: string;
  readonly userId: string;
  readonly purpose: AccountTokenPurpose;
  readonly tokenHash: string;
  readonly expiresAt: Date;
  readonly consumedAt: Date | null;
  readonly createdAt: Date;
}

export function isExpired(token: AccountToken, now: Date): boolean {
  return token.expiresAt.getTime() <= now.getTime();
}

export function isConsumed(token: AccountToken): boolean {
  return token.consumedAt !== null;
}

/** Um token só é utilizável se ainda não foi consumido e não expirou. */
export function isUsable(token: AccountToken, now: Date): boolean {
  return !isConsumed(token) && !isExpired(token, now);
}
