export interface AccountNotification {
  readonly to: string;
  readonly name: string;
  /** Token em texto puro. Só o adapter monta a URL — o domínio não sabe que existe uma. */
  readonly token: string;
}

/**
 * Porta de *intenção*, não de transporte.
 *
 * A alternativa seria algo como `send({ to, subject, html })`, mas isso empurraria assunto, corpo
 * do e-mail e montagem de link para dentro dos casos de uso — ou seja, texto de interface e
 * roteamento dentro do domínio. Aqui o domínio diz o que aconteceu e quem precisa saber; como
 * isso vira um e-mail é problema do adapter.
 */
export interface AccountNotifier {
  sendEmailVerification(notification: AccountNotification): Promise<void>;
  sendPasswordReset(notification: AccountNotification): Promise<void>;
}
