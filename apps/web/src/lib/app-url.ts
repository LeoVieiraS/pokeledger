/**
 * URL base da aplicação, do ponto de vista do servidor.
 *
 * A ordem importa: `NEXT_PUBLIC_APP_URL` ganha quando há um domínio fixo configurado; `VERCEL_URL`
 * cobre os preview deployments, que têm uma URL própria por deploy e não podem depender de env
 * fixa. Sem esse segundo caso, os links enviados por e-mail a partir de um preview apontariam para
 * produção — ou para localhost.
 */
export function getServerAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}
