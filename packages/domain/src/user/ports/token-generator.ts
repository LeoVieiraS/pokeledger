export interface TokenGenerator {
  /** Valor opaco, seguro para URL e com entropia suficiente para não ser adivinhável. */
  generate(): string;

  /**
   * Digest determinístico usado para armazenar e buscar o token.
   *
   * Precisa ser determinístico (o mesmo token sempre gera o mesmo hash) para permitir busca por
   * índice único. Por isso não é bcrypt: um hash salgado exigiria varrer a tabela comparando linha
   * a linha. Não há perda de segurança porque o token já tem entropia alta — não existe dicionário
   * a atacar.
   */
  hash(token: string): string;
}
