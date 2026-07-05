import { PrismaClient } from "../prisma/generated/client.js";

declare global {
  var prismaClient: PrismaClient | undefined;
}

export const prisma = globalThis.prismaClient ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaClient = prisma;
}

export { PrismaClient } from "../prisma/generated/client.js";
