/**
 * Reconhecimento de erros do Prisma sem depender do import de `Prisma.PrismaClientKnownRequestError`.
 *
 * O client é gerado em `prisma/generated` com caminho customizado, e importar a classe de erro de lá
 * acopla este módulo ao artefato gerado. A checagem estrutural (`code`/`meta`) é estável entre
 * versões e suficiente: o formato desses campos é parte da API pública documentada do Prisma.
 */

interface KnownRequestErrorShape {
  readonly code: string;
  readonly meta?: { readonly target?: unknown };
}

function asKnownRequestError(error: unknown): KnownRequestErrorShape | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }

  const candidate = error as { code?: unknown; meta?: unknown };

  if (typeof candidate.code !== "string") {
    return null;
  }

  return candidate as unknown as KnownRequestErrorShape;
}

/**
 * P2002 = violação de restrição única.
 *
 * Quando `field` é informado, confirma que a violação foi naquela coluna — assim um índice único
 * novo em outro campo não passa a ser reportado como se fosse conflito de e-mail.
 */
export function isUniqueConstraintViolation(error: unknown, field?: string): boolean {
  const known = asKnownRequestError(error);

  if (!known || known.code !== "P2002") {
    return false;
  }

  if (!field) {
    return true;
  }

  const target = known.meta?.target;

  if (Array.isArray(target)) {
    return target.includes(field);
  }

  return typeof target === "string" && target.includes(field);
}
