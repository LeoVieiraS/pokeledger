import { createAuthConfig } from "@pokemanager/auth";
import NextAuth from "next-auth";
import { passwordHasher, userRepository } from "./composition-root";

export const { handlers, auth, signIn, signOut } = NextAuth(
  createAuthConfig({ userRepository, passwordHasher }),
);
