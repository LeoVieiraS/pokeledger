import { UnauthorizedError } from "@pokeledger/domain";

export function requireUserId(userId: string | null | undefined): string {
  if (!userId) {
    throw new UnauthorizedError("É necessário estar autenticado para acessar este recurso");
  }

  return userId;
}
