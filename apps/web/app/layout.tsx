import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/lib/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokemanager — Gerencie sua coleção de cartas Pokémon TCG",
  description: "Dashboard, portfólio e exportação da sua coleção de cartas Pokémon TCG.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
