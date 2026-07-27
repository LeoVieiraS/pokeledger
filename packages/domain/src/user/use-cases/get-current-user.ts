import { NotFoundError } from "../../errors";
import { toPublicUser, type PublicUser } from "../entities/user";
import type { UserRepository } from "../ports/user-repository";

/**
 * Carrega o usuário da sessão.
 *
 * A sessão é um JWT e carrega apenas id, e-mail e nome — o suficiente para a maior parte das telas,
 * mas não para campos que mudam depois do login, como `emailVerifiedAt`. Montar o usuário só a
 * partir do token faria esse campo voltar sempre nulo, que é indistinguível de "conta não
 * confirmada". Uma leitura por chave primária é barata e mantém a resposta verdadeira.
 */
export class GetCurrentUser {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(userId: string): Promise<PublicUser> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      // Sessão válida apontando para um usuário que não existe mais (conta removida com o token
      // ainda vivo). Tratar como não encontrado é melhor do que devolver dados da sessão.
      throw new NotFoundError("Usuário não encontrado");
    }

    return toPublicUser(user);
  }
}
