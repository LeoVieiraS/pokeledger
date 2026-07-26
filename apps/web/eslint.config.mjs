import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { FlatCompat } from "@eslint/eslintrc";
import { baseConfig } from "@pokeledger/config/eslint";

// O eslint-config-next ainda só publica config no formato legado (eslintrc), então o FlatCompat
// faz a ponte para o flat config do ESLint 9 — mesma abordagem que o create-next-app usa.
// Este arquivo existe para manter as regras de Next restritas à app: os pacotes em packages/*
// continuam usando só o eslint.config.mjs da raiz.
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

export default [
  ...baseConfig,
  // Só core-web-vitals: o "next/typescript" redefine o plugin @typescript-eslint que o baseConfig
  // já registra, e o flat config do ESLint 9 não permite redefinir um plugin.
  ...compat.extends("next/core-web-vitals"),
  {
    ignores: [".next/**", "prisma/**", "playwright-report/**", "test-results/**"],
  },
];
