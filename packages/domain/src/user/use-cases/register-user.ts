import { z } from "zod";
import { ConflictError, ValidationError } from "../../errors";
import { toPublicUser, type PublicUser } from "../entities/user";
import type { PasswordHasher } from "../ports/password-hasher";
import type { UserRepository } from "../ports/user-repository";

export const registerUserInputSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  name: z.string().trim().min(1).max(80),
  password: z.string().min(8).max(72),
});

export type RegisterUserInput = z.infer<typeof registerUserInputSchema>;

export class RegisterUser {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: RegisterUserInput): Promise<PublicUser> {
    const parsed = registerUserInputSchema.safeParse(input);

    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Dados de cadastro inválidos");
    }

    const existing = await this.userRepository.findByEmail(parsed.data.email);

    if (existing) {
      throw new ConflictError("Já existe uma conta cadastrada com este e-mail");
    }

    const passwordHash = await this.passwordHasher.hash(parsed.data.password);

    const user = await this.userRepository.create({
      email: parsed.data.email,
      name: parsed.data.name,
      passwordHash,
    });

    return toPublicUser(user);
  }
}
