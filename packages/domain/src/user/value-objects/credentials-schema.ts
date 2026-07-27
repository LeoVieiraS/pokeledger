import { z } from "zod";

/**
 * Regras de e-mail e senha em um lugar só.
 *
 * Antes elas viviam inline no registerUserInputSchema; agora o cadastro e a redefinição de senha
 * precisam da mesma regra, e duas cópias divergiriam no primeiro ajuste.
 */
export const emailSchema = z.string().trim().toLowerCase().email("Informe um e-mail válido");

export const passwordSchema = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres")
  // 72 bytes é o limite do bcrypt: o que passa disso é silenciosamente ignorado no hash, então
  // recusar é melhor do que aceitar uma senha que não vale inteira.
  .max(72, "A senha deve ter no máximo 72 caracteres");

export const nameSchema = z
  .string()
  .trim()
  .min(1, "Informe seu nome")
  .max(80, "O nome deve ter no máximo 80 caracteres");
