import type { AccountToken } from "../entities/account-token";
import type { AccountTokenPurpose } from "../value-objects/account-token-purpose";

export interface CreateAccountTokenData {
  readonly userId: string;
  readonly purpose: AccountTokenPurpose;
  readonly tokenHash: string;
  readonly expiresAt: Date;
}

export interface AccountTokenRepository {
  create(data: CreateAccountTokenData): Promise<AccountToken>;

  /**
   * O `purpose` é parte da busca, não uma conferência posterior — é o que impede um token de
   * confirmação de e-mail de ser aceito como token de redefinição de senha.
   */
  findByHash(tokenHash: string, purpose: AccountTokenPurpose): Promise<AccountToken | null>;

  /** Token emitido mais recentemente para o par usuário/finalidade. Usado para o cooldown. */
  findLatest(userId: string, purpose: AccountTokenPurpose): Promise<AccountToken | null>;

  /**
   * Marca o token como consumido apenas se ainda não estiver. Retorna `false` quando outra
   * requisição chegou primeiro.
   *
   * A checagem precisa acontecer dentro da escrita: um `findById` seguido de `update` deixaria
   * dois cliques simultâneos no mesmo link passarem ambos.
   */
  consume(id: string, consumedAt: Date): Promise<boolean>;

  /** Invalida os tokens pendentes do par usuário/finalidade, para que só o mais recente valha. */
  deleteOutstanding(userId: string, purpose: AccountTokenPurpose): Promise<void>;
}
