export interface EmailContent {
  readonly subject: string;
  readonly html: string;
  readonly text: string;
}

/**
 * Moldura HTML compartilhada pelos e-mails transacionais.
 *
 * Estilos ficam inline porque clientes de e-mail (Gmail, Outlook) descartam `<style>` no `<head>`
 * de forma inconsistente. O layout é uma coluna única, sem imagens externas: some o risco de
 * quebrar quando o cliente bloqueia carregamento remoto, que é o padrão em boa parte deles.
 */
export function renderLayout(options: {
  readonly heading: string;
  readonly bodyHtml: string;
  readonly ctaLabel: string;
  readonly ctaUrl: string;
  readonly footerHtml: string;
}): string {
  return `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
      <tr>
        <td>
          <p style="margin:0 0 24px;font-size:18px;font-weight:700;color:#dc2626;">PokeLedger</p>
          <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;">${escapeHtml(options.heading)}</h1>
          ${options.bodyHtml}
          <p style="margin:24px 0;">
            <a href="${escapeHtml(options.ctaUrl)}" style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;">${escapeHtml(options.ctaLabel)}</a>
          </p>
          <p style="margin:0 0 8px;font-size:13px;color:#52525b;">
            Se o botão não funcionar, copie e cole este endereço no navegador:
          </p>
          <p style="margin:0 0 24px;font-size:13px;word-break:break-all;color:#52525b;">${escapeHtml(options.ctaUrl)}</p>
          <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;" />
          <p style="margin:0;font-size:13px;color:#71717a;">${options.footerHtml}</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * O nome do usuário vem do cadastro e entra no corpo do e-mail. Sem escape, um nome com `<script>`
 * ou com aspas quebraria a marcação — ou pior, seria interpretado por clientes que renderizam HTML.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
