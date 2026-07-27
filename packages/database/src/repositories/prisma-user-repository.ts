import { ConflictError, type CreateUserData, type User, type UserRepository } from "@pokeledger/domain";
import type { PrismaClient } from "../client";
import { isUniqueConstraintViolation } from "../prisma-errors";

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    return record ? toDomainUser(record) : null;
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    return record ? toDomainUser(record) : null;
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      const record = await this.prisma.user.create({ data });
      return toDomainUser(record);
    } catch (error) {
      // O caso de uso já checa duplicata antes de chamar aqui, mas entre a checagem e a escrita
      // cabe outro cadastro com o mesmo e-mail. Sem este catch, essa corrida vira erro 500.
      if (isUniqueConstraintViolation(error, "email")) {
        throw new ConflictError("Já existe uma conta cadastrada com este e-mail");
      }

      throw error;
    }
  }

  async markEmailVerified(userId: string, verifiedAt: Date): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: verifiedAt },
    });
    return toDomainUser(record);
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    return toDomainUser(record);
  }
}

interface PrismaUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
}

function toDomainUser(record: PrismaUserRecord): User {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    passwordHash: record.passwordHash,
    emailVerifiedAt: record.emailVerifiedAt,
    createdAt: record.createdAt,
  };
}
