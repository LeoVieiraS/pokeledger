import { createHash, randomBytes } from "node:crypto";
import type { TokenGenerator } from "@pokeledger/domain";

/** 32 bytes = 256 bits de entropia. Adivinhar um token é inviável mesmo com tentativas ilimitadas. */
const TOKEN_BYTES = 32;

export class CryptoTokenGenerator implements TokenGenerator {
  generate(): string {
    // base64url em vez de base64: não produz `+`, `/` nem `=`, que precisariam de encoding na URL
    // e frequentemente são quebrados por clientes de e-mail ao detectar links.
    return randomBytes(TOKEN_BYTES).toString("base64url");
  }

  hash(token: string): string {
    // SHA-256, e não bcrypt como nas senhas. Dois motivos: o token já tem entropia alta, então não
    // há dicionário a atacar e o custo do hash lento não compra nada; e bcrypt é salgado, o que
    // impediria buscar o token por índice único — a consulta viraria uma varredura da tabela.
    return createHash("sha256").update(token).digest("hex");
  }
}
