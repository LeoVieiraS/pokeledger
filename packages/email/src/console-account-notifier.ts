import type { AccountNotification, AccountNotifier } from "@pokeledger/domain";
import { buildEmailVerificationUrl, buildPasswordResetUrl } from "./account-urls";

/**
 * Adapter de desenvolvimento: imprime no stdout o link que seria enviado por e-mail.
 *
 * É o que torna o fluxo completo exercitável em dev e nos testes sem chave da Resend nem domínio
 * verificado. Como ele expõe no log um token que dá acesso à conta, recusa-se a rodar em produção
 * — falhar alto na inicialização é muito melhor do que descobrir depois que os e-mails "sumiram"
 * ou que os tokens estavam nos logs.
 */
export class ConsoleAccountNotifier implements AccountNotifier {
  constructor(private readonly appUrl: string) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "ConsoleAccountNotifier não pode ser usado em produção: configure RESEND_API_KEY e EMAIL_FROM.",
      );
    }
  }

  async sendEmailVerification(notification: AccountNotification): Promise<void> {
    this.print(
      "CONFIRMAÇÃO DE E-MAIL",
      notification,
      buildEmailVerificationUrl(this.appUrl, notification.token),
    );
  }

  async sendPasswordReset(notification: AccountNotification): Promise<void> {
    this.print(
      "REDEFINIÇÃO DE SENHA",
      notification,
      buildPasswordResetUrl(this.appUrl, notification.token),
    );
  }

  private print(label: string, notification: AccountNotification, url: string): void {
    console.log(
      [
        "",
        `┌─ ${label} (modo dev — nenhum e-mail foi enviado)`,
        `│  para: ${notification.to}`,
        `│  link: ${url}`,
        "└─",
        "",
      ].join("\n"),
    );
  }
}
