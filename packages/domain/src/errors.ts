export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {}

export class NotFoundError extends DomainError {}

export class ConflictError extends DomainError {}

export class UnauthorizedError extends DomainError {}

/**
 * Token de confirmação de e-mail ou de redefinição de senha inexistente, expirado, já usado ou
 * emitido para outra finalidade.
 *
 * Os quatro casos compartilham uma classe de propósito porque a interface oferece a mesma saída
 * para todos (reenviar o link) — a diferença fica na mensagem, não no tipo.
 */
export class InvalidTokenError extends DomainError {}

/** Tentativa de autenticar numa conta que ainda não confirmou o e-mail. */
export class EmailNotVerifiedError extends DomainError {}
