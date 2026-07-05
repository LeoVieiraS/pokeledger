import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@pokeledger/domain",
    "@pokeledger/database",
    "@pokeledger/auth",
    "@pokeledger/graphql",
    "@pokeledger/ui",
    "@pokeledger/shared",
  ],
  serverExternalPackages: ["pdfkit", "@prisma/client"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.pokemontcg.io" }],
  },
};

export default nextConfig;
