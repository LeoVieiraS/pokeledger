import { z } from "zod";
import { ValidationError } from "../../errors";
import { isEmailVerified } from "../entities/user";
import type { UserRepository } from "../ports/user-repository";
import type { AccountTokenIssuer } from "../services/account-token-issuer";
import { emailSchema } from "../value-objects/credentials-schema";

export const resendEmailVerificationInputSchema = z.object({ email: emailSchema });

export type ResendEmailVerificationInput = z.infer<typeof resendEmailVerificationInputSchema>;

/**
 * Reenvia a confirmação de cadastro.
 *
 * Resolve com sucesso em todos os caminhos — e-mail inexistente, conta já confirmada ou dentro do
 * cooldown. Diferenciar essas respostas transformaria o formulário num verificador de quais
 * e-mails têm conta no sistema.
 */
export class ResendEmailVerification {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenIssuer: AccountTokenIssuer,
  ) {}

  async execute(input: ResendEmailVerificationInput): Promise<void> {
    const parsed = resendEmailVerificationInputSchema.safeParse(input);

    // Formato inválido é a única falha reportada: não revela nada sobre a base de usuários.
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Informe um e-mail válido");
    }

    const user = await this.userRepository.findByEmail(parsed.data.email);

    if (!user || isEmailVerified(user)) {
      return;
    }

    await this.tokenIssuer.issueEmailVerification(user);
  }
}
