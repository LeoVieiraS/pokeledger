import type {
  AccountToken,
  AccountTokenPurpose,
  AccountTokenRepository,
  CreateAccountTokenData,
} from "@pokeledger/domain";
import { isAccountTokenPurpose } from "@pokeledger/domain";
import type { PrismaClient } from "../client";

export class PrismaAccountTokenRepository implements AccountTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateAccountTokenData): Promise<AccountToken> {
    const record = await this.prisma.userToken.create({ data });
    return toDomainToken(record);
  }

  async findByHash(
    tokenHash: string,
    purpose: AccountTokenPurpose,
  ): Promise<AccountToken | null> {
    // `purpose` faz parte do filtro, e não de uma conferência posterior: é o que impede um token
    // de confirmação de e-mail de ser aceito como token de redefinição de senha.
    const record = await this.prisma.userToken.findFirst({ where: { tokenHash, purpose } });
    return record ? toDomainToken(record) : null;
  }

  async findLatest(
    userId: string,
    purpose: AccountTokenPurpose,
  ): Promise<AccountToken | null> {
    const record = await this.prisma.userToken.findFirst({
      where: { userId, purpose },
      orderBy: { createdAt: "desc" },
    });
    return record ? toDomainToken(record) : null;
  }

  async consume(id: string, consumedAt: Date): Promise<boolean> {
    // A condição `consumedAt: null` vive dentro do UPDATE para que o banco resolva a corrida:
    // dois cliques simultâneos no mesmo link produzem um count 1 e um count 0.
    const result = await this.prisma.userToken.updateMany({
      where: { id, consumedAt: null },
      data: { consumedAt },
    });

    return result.count === 1;
  }

  async deleteOutstanding(userId: string, purpose: AccountTokenPurpose): Promise<void> {
    await this.prisma.userToken.deleteMany({ where: { userId, purpose, consumedAt: null } });
  }
}

interface PrismaUserTokenRecord {
  id: string;
  userId: string;
  purpose: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

function toDomainToken(record: PrismaUserTokenRecord): AccountToken {
  if (!isAccountTokenPurpose(record.purpose)) {
    // Só acontece se alguém gravar um purpose fora do domínio direto no banco. Falhar alto é mais
    // seguro do que devolver um token cuja finalidade não reconhecemos.
    throw new Error(`Finalidade de token desconhecida: ${record.purpose}`);
  }

  return {
    id: record.id,
    userId: record.userId,
    purpose: record.purpose,
    tokenHash: record.tokenHash,
    expiresAt: record.expiresAt,
    consumedAt: record.consumedAt,
    createdAt: record.createdAt,
  };
}
