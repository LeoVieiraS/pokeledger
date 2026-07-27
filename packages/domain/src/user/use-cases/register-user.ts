import { z } from "zod";
import { ConflictError, ValidationError } from "../../errors";
import { toPublicUser, type PublicUser } from "../entities/user";
import type { PasswordHasher } from "../ports/password-hasher";
import type { UserRepository } from "../ports/user-repository";
import type { AccountTokenIssuer } from "../services/account-token-issuer";
import { emailSchema, nameSchema, passwordSchema } from "../value-objects/credentials-schema";

export const registerUserInputSchema = z.object({
  email: emailSchema,
  name: nameSchema,
  password: passwordSchema,
});

export type RegisterUserInput = z.infer<typeof registerUserInputSchema>;

export class RegisterUser {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenIssuer: AccountTokenIssuer,
  ) {}

  async execute(input: RegisterUserInput): Promise<PublicUser> {
    const parsed = registerUserInputSchema.safeParse(input);

    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Dados de cadastro inválidos");
    }

    const existing = await this.userRepository.findByEmail(parsed.data.email);

    if (existing) {
      // Vale mesmo quando a conta existente ainda não foi confirmada. Reenviar a confirmação aqui
      // deixaria qualquer um regenerar tokens de uma conta alheia só sabendo o e-mail.
      throw new ConflictError("Já existe uma conta cadastrada com este e-mail");
    }

    const passwordHash = await this.passwordHasher.hash(parsed.data.password);

    // A conta nasce sem `emailVerifiedAt` e, portanto, sem conseguir autenticar até o usuário
    // clicar no link. É isso que amarra o cadastro a um endereço real.
    const user = await this.userRepository.create({
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
    });

    try {
      await this.tokenIssuer.issueEmailVerification(user);
    } catch (error) {
      // A conta e o token já foram gravados; só a entrega falhou. Propagar o erro aqui criaria um
      // beco sem saída: o usuário veria "erro inesperado", a conta existiria pendente, tentar de
      // novo daria "e-mail já cadastrado" e ele não conseguiria nem entrar nem se recadastrar.
      //
      // Deixando o cadastro concluir, ele chega na tela de confirmação, que tem o botão de
      // reenvio — e esse botão, sim, reporta falha de envio, porque enviar é a única função dele.
      console.error("Falha ao enviar o e-mail de confirmação do cadastro:", error);
    }

    return toPublicUser(user);
  }
}
