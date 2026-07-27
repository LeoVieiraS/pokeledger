import type { AccountNotification, AccountNotifier } from "@pokeledger/domain";
import { Resend } from "resend";
import { buildEmailVerificationUrl, buildPasswordResetUrl } from "./account-urls";
import { renderEmailVerification } from "./templates/email-verification";
import { renderPasswordReset } from "./templates/password-reset";
import type { EmailContent } from "./templates/layout";

export interface ResendAccountNotifierConfig {
  readonly apiKey: string;
  /** Remetente completo, ex.: `PokeLedger <nao-responda@seudominio.com>`. */
  readonly from: string;
  /** Base dos links do e-mail, ex.: `https://pokemanager-pink.vercel.app`. */
  readonly appUrl: string;
}

export class ResendAccountNotifier implements AccountNotifier {
  private readonly resend: Resend;

  // A configuração chega pelo construtor em vez de ser lida de process.env aqui: quem decide de
  // onde vem a chave é o composition root, como já acontece com o Prisma.
  constructor(private readonly config: ResendAccountNotifierConfig) {
    this.resend = new Resend(config.apiKey);
  }

  async sendEmailVerification(notification: AccountNotification): Promise<void> {
    const url = buildEmailVerificationUrl(this.config.appUrl, notification.token);
    await this.send(notification.to, renderEmailVerification({ name: notification.name, verificationUrl: url }));
  }

  async sendPasswordReset(notification: AccountNotification): Promise<void> {
    const url = buildPasswordResetUrl(this.config.appUrl, notification.token);
    await this.send(notification.to, renderPasswordReset({ name: notification.name, resetUrl: url }));
  }

  private async send(to: string, content: EmailContent): Promise<void> {
    const { error } = await this.resend.emails.send({
      from: this.config.from,
      to,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    // O SDK devolve o erro no retorno em vez de lançar. Sem esta checagem, uma falha de envio
    // passaria como sucesso e o usuário ficaria esperando um e-mail que nunca chegou.
    if (error) {
      // A mensagem do erro entra no log, mas o destinatário e o token não: e-mail é dado pessoal e
      // o token dá acesso à conta.
      throw new Error(`Falha ao enviar e-mail pela Resend: ${error.message}`);
    }
  }
}
