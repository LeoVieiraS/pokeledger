/**
 * Montagem dos links que vão nos e-mails.
 *
 * Fica no adapter, e não no domínio: os casos de uso entregam apenas o token, sem saber que ele
 * vira uma URL. Os dois adapters (Resend e console) compartilham estas funções para que o link
 * impresso em dev seja exatamente o mesmo que seria enviado em produção.
 */

function buildUrl(appUrl: string, path: string, token: string): string {
  // O construtor de URL cuida do encoding do token e de barras duplicadas na base.
  const url = new URL(path, appUrl.endsWith("/") ? appUrl : `${appUrl}/`);
  url.searchParams.set("token", token);
  return url.toString();
}

export function buildEmailVerificationUrl(appUrl: string, token: string): string {
  return buildUrl(appUrl, "verify-email", token);
}

export function buildPasswordResetUrl(appUrl: string, token: string): string {
  return buildUrl(appUrl, "reset-password", token);
}
