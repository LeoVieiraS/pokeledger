import { CredentialsSignin } from "next-auth";

/**
 * Credencial correta, mas conta ainda não confirmada por e-mail.
 *
 * Precisa herdar de `CredentialsSignin` do Auth.js: é o único tipo de erro que o provider propaga
 * até o cliente com o `code` preservado. Qualquer outro erro lançado no `authorize` vira um
 * `CallbackRouteError` genérico, e a tela de login não conseguiria oferecer o reenvio.
 */
export class EmailNotVerifiedSignin extends CredentialsSignin {
  code = "email_not_verified";
}
