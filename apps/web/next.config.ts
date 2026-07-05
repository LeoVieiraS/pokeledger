import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@pokemanager/domain",
    "@pokemanager/database",
    "@pokemanager/auth",
    "@pokemanager/graphql",
    "@pokemanager/ui",
    "@pokemanager/shared",
  ],
  serverExternalPackages: ["pdfkit", "@prisma/client"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.pokemontcg.io" }],
  },
};

export default nextConfig;
