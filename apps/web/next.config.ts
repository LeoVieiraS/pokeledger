import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@pokeledger/domain",
    "@pokeledger/database",
    "@pokeledger/email",
    "@pokeledger/auth",
    "@pokeledger/graphql",
    "@pokeledger/ui",
    "@pokeledger/shared",
  ],
  serverExternalPackages: ["pdfkit", "@prisma/client"],
  // O query engine do Prisma é copiado para ./prisma/generated por scripts/copy-prisma-engine.mjs
  // (ver o porquê lá). Sem este include ele não entra no bundle da função serverless e o runtime
  // falha com "Prisma Client could not locate the Query Engine".
  outputFileTracingRoot: path.join(__dirname, "../.."),
  outputFileTracingIncludes: {
    "/**/*": ["./prisma/generated/**/*"],
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.pokemontcg.io" }],
  },
};

export default nextConfig;
