import { renderLayout, type EmailContent } from "./layout";

export function renderEmailVerification(options: {
  readonly name: string;
  readonly verificationUrl: string;
}): EmailContent {
  return {
    subject: "Confirme seu e-mail — PokeLedger",
    html: renderLayout({
      // Sem escape aqui: `renderLayout` escapa `heading`. Escapar nos dois lugares produziria
      // `&amp;lt;` e o nome apareceria com entidades HTML visíveis no e-mail.
      heading: `Olá, ${options.name}! Confirme seu e-mail`,
      bodyHtml: `<p style="margin:0 0 16px;line-height:1.6;">Falta um passo para ativar sua conta no PokeLedger. Clique no botão abaixo para confirmar que este endereço é seu.</p>`,
      ctaLabel: "Confirmar e-mail",
      ctaUrl: options.verificationUrl,
      footerHtml:
        "Este link vale por 24 horas. Se você não criou uma conta no PokeLedger, ignore este e-mail.",
    }),
    text: [
      `Olá, ${options.name}!`,
      "",
      "Falta um passo para ativar sua conta no PokeLedger. Acesse o endereço abaixo para confirmar que este e-mail é seu:",
      "",
      options.verificationUrl,
      "",
      "Este link vale por 24 horas. Se você não criou uma conta no PokeLedger, ignore este e-mail.",
    ].join("\n"),
  };
}
