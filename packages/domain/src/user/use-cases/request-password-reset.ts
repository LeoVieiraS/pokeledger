import { z } from "zod";
import { ValidationError } from "../../errors";
import type { UserRepository } from "../ports/user-repository";
import type { AccountTokenIssuer } from "../services/account-token-issuer";
import { emailSchema } from "../value-objects/credentials-schema";

export const requestPasswordResetInputSchema = z.object({ email: emailSchema });

export type RequestPasswordResetInput = z.infer<typeof requestPasswordResetInputSchema>;

/**
 * Solicita o link de redefinição de senha.
 *
 * Como o reenvio de confirmação, resolve com sucesso mesmo quando o e-mail não tem conta — a
 * interface responde sempre "se existir uma conta com esse e-mail, enviamos o link".
 *
 * Contas ainda não confirmadas também recebem o link: concluir a redefinição prova controle da
 * caixa de entrada, então o `ResetPassword` aproveita e confirma a conta. Isso evita o beco sem
 * saída de quem se cadastrou, não confirmou e esqueceu a senha.
 */
export class RequestPasswordReset {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenIssuer: AccountTokenIssuer,
  ) {}

  async execute(input: RequestPasswordResetInput): Promise<void> {
    const parsed = requestPasswordResetInputSchema.safeParse(input);

    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Informe um e-mail válido");
    }

    const user = await this.userRepository.findByEmail(parsed.data.email);

    if (!user) {
      return;
    }

    await this.tokenIssuer.issuePasswordReset(user);
  }
}
