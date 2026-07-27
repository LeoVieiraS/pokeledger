/**
 * Finalidade de um token de conta.
 *
 * É o discriminador da tabela única de tokens. Toda busca precisa filtrar por ele na consulta —
 * conferir a finalidade depois de carregar o token deixaria um link de confirmação de e-mail
 * servir para trocar a senha da conta.
 */
export type AccountTokenPurpose = "EMAIL_VERIFICATION" | "PASSWORD_RESET";

export const ACCOUNT_TOKEN_PURPOSES: readonly AccountTokenPurpose[] = [
  "EMAIL_VERIFICATION",
  "PASSWORD_RESET",
];

export function isAccountTokenPurpose(value: string): value is AccountTokenPurpose {
  return (ACCOUNT_TOKEN_PURPOSES as readonly string[]).includes(value);
}
