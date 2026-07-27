import { z } from "zod";
import { InvalidTokenError, ValidationError } from "../../errors";
import { isUsable } from "../entities/account-token";
import { isEmailVerified, toPublicUser, type PublicUser } from "../entities/user";
import type { AccountTokenRepository } from "../ports/account-token-repository";
import type { PasswordHasher } from "../ports/password-hasher";
import type { TokenGenerator } from "../ports/token-generator";
import type { UserRepository } from "../ports/user-repository";
import { passwordSchema } from "../value-objects/credentials-schema";

export const resetPasswordInputSchema = z.object({
  token: z.string().trim().min(1, "Token ausente"),
  password: passwordSchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;

export class ResetPassword {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: AccountTokenRepository,
    private readonly tokenGenerator: TokenGenerator,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ResetPasswordInput): Promise<PublicUser> {
    const parsed = resetPasswordInputSchema.safeParse(input);

    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Dados inválidos");
    }

    const tokenHash = this.tokenGenerator.hash(parsed.data.token);
    const token = await this.tokenRepository.findByHash(tokenHash, "PASSWORD_RESET");

    if (!token || !isUsable(token, new Date())) {
      throw new InvalidTokenError("Este link de redefinição é inválido ou expirou");
    }

    const user = await this.userRepository.findById(token.userId);

    if (!user) {
      throw new InvalidTokenError("Este link de redefinição é inválido ou expirou");
    }

    // Consome antes de trocar a senha: se duas requisições chegarem juntas, só uma prossegue.
    const consumed = await this.tokenRepository.consume(token.id, new Date());

    if (!consumed) {
      throw new InvalidTokenError("Este link de redefinição já foi utilizado");
    }

    const passwordHash = await this.passwordHasher.hash(parsed.data.password);
    let updated = await this.userRepository.updatePasswordHash(user.id, passwordHash);

    // Concluir a redefinição prova que a pessoa controla a caixa de entrada — a mesma coisa que a
    // confirmação de cadastro prova. Marcar aqui evita o beco sem saída de quem nunca confirmou.
    if (!isEmailVerified(updated)) {
      updated = await this.userRepository.markEmailVerified(user.id, new Date());
    }

    // Uma redefinição concluída invalida qualquer outro link pendente da conta, dos dois tipos:
    // se a solicitação partiu de um sequestro de conta, os links do atacante morrem aqui.
    await this.tokenRepository.deleteOutstanding(user.id, "PASSWORD_RESET");
    await this.tokenRepository.deleteOutstanding(user.id, "EMAIL_VERIFICATION");

    return toPublicUser(updated);
  }
}
