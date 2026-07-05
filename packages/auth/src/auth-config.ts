import type { PasswordHasher, UserRepository } from "@pokemanager/domain";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export interface AuthConfigDependencies {
  readonly userRepository: UserRepository;
  readonly passwordHasher: PasswordHasher;
}

export function createAuthConfig(deps: AuthConfigDependencies): NextAuthConfig {
  return {
    session: { strategy: "jwt" },
    pages: { signIn: "/login" },
    providers: [
      Credentials({
        name: "credentials",
        credentials: {
          email: { label: "E-mail", type: "email" },
          password: { label: "Senha", type: "password" },
        },
        async authorize(rawCredentials) {
          const parsed = credentialsSchema.safeParse(rawCredentials);

          if (!parsed.success) {
            return null;
          }

          const user = await deps.userRepository.findByEmail(parsed.data.email);

          if (!user) {
            return null;
          }

          const isValidPassword = await deps.passwordHasher.verify(
            parsed.data.password,
            user.passwordHash,
          );

          if (!isValidPassword) {
            return null;
          }

          return { id: user.id, email: user.email, name: user.name };
        },
      }),
    ],
    callbacks: {
      async jwt({ token, user }) {
        if (user?.id) {
          token.userId = user.id;
        }
        return token;
      },
      async session({ session, token }) {
        if (session.user && typeof token.userId === "string") {
          session.user.id = token.userId;
        }
        return session;
      },
    },
  };
}
