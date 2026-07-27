import { EmailNotVerifiedError } from "@pokeledger/domain";
import type { PasswordHasher, UserRepository } from "@pokeledger/domain";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { EmailNotVerifiedSignin } from "./errors";
import { verifyCredentials } from "./verify-credentials";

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
          try {
            return await verifyCredentials(deps, rawCredentials);
          } catch (error) {
            // Tradução na fronteira: a regra é do domínio, mas só um CredentialsSignin chega ao
            // cliente com o `code` preservado — qualquer outro erro vira CallbackRouteError
            // genérico e a tela de login não conseguiria oferecer o reenvio da confirmação.
            if (error instanceof EmailNotVerifiedError) {
              throw new EmailNotVerifiedSignin();
            }

            throw error;
          }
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
