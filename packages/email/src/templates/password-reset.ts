import { renderLayout, type EmailContent } from "./layout";

export function renderPasswordReset(options: {
  readonly name: string;
  readonly resetUrl: string;
}): EmailContent {
  return {
    subject: "Redefinição de senha — PokeLedger",
    html: renderLayout({
      // Escape acontece só dentro de `renderLayout` — ver comentário em email-verification.ts.
      heading: `Olá, ${options.name}! Redefina sua senha`,
      bodyHtml: `<p style="margin:0 0 16px;line-height:1.6;">Recebemos um pedido para redefinir a senha da sua conta no PokeLedger. Clique no botão abaixo para escolher uma nova senha.</p>`,
      ctaLabel: "Redefinir senha",
      ctaUrl: options.resetUrl,
      // A instrução final importa: se o pedido não partiu do dono da conta, avisar que a senha
      // atual continua valendo evita pânico desnecessário.
      footerHtml:
        "Este link vale por 1 hora. Se você não pediu a redefinição, ignore este e-mail — sua senha atual continua valendo.",
    }),
    text: [
      `Olá, ${options.name}!`,
      "",
      "Recebemos um pedido para redefinir a senha da sua conta no PokeLedger. Acesse o endereço abaixo para escolher uma nova senha:",
      "",
      options.resetUrl,
      "",
      "Este link vale por 1 hora. Se você não pediu a redefinição, ignore este e-mail — sua senha atual continua valendo.",
    ].join("\n"),
  };
}
