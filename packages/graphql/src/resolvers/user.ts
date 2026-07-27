import type { PublicUser } from "@pokeledger/domain";

export const UserResolver = {
  /**
   * Sem este resolver, o GraphQL serializa o `Date` para o campo String usando `valueOf()`, e o
   * cliente recebe o epoch em milissegundos como texto ("1785100009272"). ISO 8601 é legível,
   * ordenável e o que qualquer cliente espera de uma data em JSON.
   */
  emailVerifiedAt: (parent: PublicUser) => parent.emailVerifiedAt?.toISOString() ?? null,
};
