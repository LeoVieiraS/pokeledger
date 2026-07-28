import type { User } from "../entities/user";
import type { AccountNotifier } from "../ports/account-notifier";
import type { AccountTokenRepository } from "../ports/account-token-repository";
import type { TokenGenerator } from "../ports/token-generator";
import type { AccountTokenPurpose } from "../value-objects/account-token-purpose";

const MINUTE_MS = 60_000;

/** Prazo generoso: o usuário pode só abrir o e-mail no dia seguinte. */
export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * MINUTE_MS;

/** Prazo curto: um link que troca senha é mais perigoso parado numa caixa de entrada. */
export const PASSWORD_RESET_TTL_MS = 60 * MINUTE_MS;

/**
 * Intervalo mínimo entre duas emissões para o mesmo par usuário/finalidade. Sem isso, qualquer um
 * pode usar o formulário de reenvio para inundar a caixa de entrada de terceiros e queimar a cota
 * de envio.
 */
export const ISSUE_COOLDOWN_MS = 60_000;

/**
 * Emite tokens de conta e dispara o e-mail correspondente.
 *
 * Existe porque três casos de uso (cadastro, reenvio de confirmação e pedido de redefinição)
 * fariam exatamente a mesma sequência de quatro passos — respeitar cooldown, invalidar os tokens
 * pendentes, gerar e gravar o novo, notificar. Deixar isso em cada um deles significaria três
 * cópias de uma regra de segurança.
 */
export class AccountTokenIssuer {
  constructor(
    private readonly tokenRepository: AccountTokenRepository,
    private readonly tokenGenerator: TokenGenerator,
    private readonly accountNotifier: AccountNotifier,
  ) {}

  async issueEmailVerification(user: User): Promise<void> {
    await this.issue(user, "EMAIL_VERIFICATION", EMAIL_VERIFICATION_TTL_MS, (token) =>
      this.accountNotifier.sendEmailVerification({ to: user.email, name: user.name, token }),
    );
  }

  async issuePasswordReset(user: User): Promise<void> {
    await this.issue(user, "PASSWORD_RESET", PASSWORD_RESET_TTL_MS, (token) =>
      this.accountNotifier.sendPasswordReset({ to: user.email, name: user.name, token }),
    );
  }

  private async issue(
    user: User,
    purpose: AccountTokenPurpose,
    ttlMs: number,
    notify: (token: string) => Promise<void>,
  ): Promise<void> {
    const now = new Date();

    if (await this.isWithinCooldown(user.id, purpose, now)) {
      // Silencioso de propósito: sinalizar o bloqueio revelaria que a conta existe e está pendente.
      return;
    }

    // Invalida antes de criar, para que apenas o link mais recente funcione. Se o usuário pediu
    // outro e-mail é porque o anterior não serviu.
    await this.tokenRepository.deleteOutstanding(user.id, purpose);

    const token = this.tokenGenerator.generate();

    await this.tokenRepository.create({
      userId: user.id,
      purpose,
      tokenHash: this.tokenGenerator.hash(token),
      expiresAt: new Date(now.getTime() + ttlMs),
    });

    try {
      await notify(token);
    } catch (error) {
      // Falha de entrega não pode virar resposta de erro para quem chamou.
      //
      // Os três fluxos que emitem token respondem sucesso para e-mail sem conta, de propósito —
      // é o que impede os formulários de revelarem quem está cadastrado. Se a falha de envio
      // subisse, a diferença entre "sucesso" (e-mail desconhecido, nada enviado) e "erro"
      // (e-mail conhecido, envio falhou) passaria a denunciar exatamente o que escondemos.
      //
      // O token já está gravado, então o link continua válido se a entrega for retomada; e a
      // falha fica no log para quem opera o sistema.
      console.error(`Falha ao enviar e-mail de conta (${purpose}):`, error);
    }
  }

  private async isWithinCooldown(
    userId: string,
    purpose: AccountTokenPurpose,
    now: Date,
  ): Promise<boolean> {
    const latest = await this.tokenRepository.findLatest(userId, purpose);

    if (!latest) {
      return false;
    }

    return now.getTime() - latest.createdAt.getTime() < ISSUE_COOLDOWN_MS;
  }
}
