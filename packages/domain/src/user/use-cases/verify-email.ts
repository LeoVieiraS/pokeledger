import { z } from "zod";
import { InvalidTokenError, ValidationError } from "../../errors";
import { isConsumed, isExpired } from "../entities/account-token";
import { isEmailVerified, toPublicUser, type PublicUser } from "../entities/user";
import type { AccountTokenRepository } from "../ports/account-token-repository";
import type { TokenGenerator } from "../ports/token-generator";
import type { UserRepository } from "../ports/user-repository";

export const verifyEmailInputSchema = z.object({
  token: z.string().trim().min(1, "Token ausente"),
});

export type VerifyEmailInput = z.infer<typeof verifyEmailInputSchema>;

export class VerifyEmail {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: AccountTokenRepository,
    private readonly tokenGenerator: TokenGenerator,
  ) {}

  async execute(input: VerifyEmailInput): Promise<PublicUser> {
    const parsed = verifyEmailInputSchema.safeParse(input);

    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Token inválido");
    }

    const tokenHash = this.tokenGenerator.hash(parsed.data.token);
    const token = await this.tokenRepository.findByHash(tokenHash, "EMAIL_VERIFICATION");

    if (!token) {
      throw new InvalidTokenError("Este link de confirmação é inválido");
    }

    const user = await this.userRepository.findById(token.userId);

    if (!user) {
      throw new InvalidTokenError("Este link de confirmação é inválido");
    }

    // Idempotência: clientes de e-mail fazem pré-fetch de links e usuários clicam duas vezes.
    // Se o trabalho já foi feito, o resultado é sucesso — não um erro confuso.
    if (isEmailVerified(user)) {
      return toPublicUser(user);
    }

    if (isConsumed(token)) {
      throw new InvalidTokenError("Este link de confirmação já foi utilizado");
    }

    if (isExpired(token, new Date())) {
      throw new InvalidTokenError("Este link de confirmação expirou");
    }

    const consumed = await this.tokenRepository.consume(token.id, new Date());

    if (!consumed) {
      // Outra requisição consumiu o token entre a leitura e a escrita. Ela vai concluir a
      // verificação, então relemos o usuário em vez de falhar.
      const refreshed = await this.userRepository.findById(token.userId);

      if (refreshed && isEmailVerified(refreshed)) {
        return toPublicUser(refreshed);
      }

      throw new InvalidTokenError("Este link de confirmação já foi utilizado");
    }

    const verified = await this.userRepository.markEmailVerified(user.id, new Date());

    return toPublicUser(verified);
  }
}
