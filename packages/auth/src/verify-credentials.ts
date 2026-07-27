import { EmailNotVerifiedError, emailSchema, isEmailVerified } from "@pokeledger/domain";
import type { PasswordHasher, UserRepository } from "@pokeledger/domain";
import { z } from "zod";

export const credentialsSchema = z.object({
  // Reusa a regra do domínio para que login e cadastro normalizem o e-mail do mesmo jeito —
  // divergir aqui faria "Ash@Kanto.com" cadastrar mas não logar.
  email: emailSchema,
  password: z.string().min(1),
});

export interface VerifyCredentialsDependencies {
  readonly userRepository: UserRepository;
  readonly passwordHasher: PasswordHasher;
}

export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
}

/**
 * Decide se um par e-mail/senha autentica, sem saber que existe Auth.js.
 *
 * Mantida separada de `createAuthConfig` porque é a regra de segurança central da aplicação e
 * merece teste direto — importar o `next-auth` só para exercitá-la arrastaria o runtime do Next
 * para dentro do ambiente de teste.
 *
 * Retorna `null` quando as credenciais não conferem (sem distinguir "e-mail não existe" de "senha
 * errada") e lança `EmailNotVerifiedError` quando a senha está certa mas a conta está pendente.
 */
export async function verifyCredentials(
  deps: VerifyCredentialsDependencies,
  rawCredentials: unknown,
): Promise<AuthenticatedUser | null> {
  const parsed = credentialsSchema.safeParse(rawCredentials);

  if (!parsed.success) {
    return null;
  }

  const user = await deps.userRepository.findByEmail(parsed.data.email);

  if (!user) {
    return null;
  }

  const isValidPassword = await deps.passwordHasher.verify(parsed.data.password, user.passwordHash);

  if (!isValidPassword) {
    return null;
  }

  // A checagem vem DEPOIS da senha de propósito. Verificar antes transformaria a tela de login num
  // oráculo: quem não sabe a senha descobriria quais e-mails têm cadastro pendente.
  if (!isEmailVerified(user)) {
    throw new EmailNotVerifiedError("Confirme seu e-mail antes de entrar");
  }

  return { id: user.id, email: user.email, name: user.name };
}
