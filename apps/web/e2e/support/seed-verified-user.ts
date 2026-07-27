import { BcryptPasswordHasher } from "@pokeledger/auth/password";
import { prisma } from "@pokeledger/database";

export interface SeededUser {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

/**
 * Cria um usuário já confirmado direto no banco.
 *
 * Existe porque o cadastro pela interface deixa a conta pendente de confirmação por e-mail, e o
 * link só sai no stdout do servidor — inacessível para o Playwright. Semear direto evita duas
 * alternativas piores: um endpoint de teste (que entraria no bundle de produção) ou raspar o
 * stdout do dev server (frágil e dependente de como ele foi iniciado).
 *
 * A jornada de cadastro em si continua coberta pelo auth-journey.spec.ts.
 */
export async function seedVerifiedUser(): Promise<SeededUser> {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const user: SeededUser = {
    name: "Treinador Teste",
    email: `treinador-${id}@pokeledger.test`,
    password: "pikachu123",
  };

  const passwordHash = await new BcryptPasswordHasher().hash(user.password);

  await prisma.user.create({
    data: {
      email: user.email,
      name: user.name,
      passwordHash,
      // É o que diferencia este usuário de um recém-cadastrado: sem a data, o authorize() recusa.
      emailVerifiedAt: new Date(),
    },
  });

  return user;
}

/** E-mail único para os testes que exercitam o cadastro pela interface. */
export function uniqueEmail(prefix: string): string {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${prefix}-${id}@pokeledger.test`;
}
