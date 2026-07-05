import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-poke-red-500 via-poke-red-600 to-poke-ink-900 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-poke-ink-900 bg-white shadow-lg">
            <div className="h-6 w-6 rounded-full border-2 border-poke-ink-900 bg-poke-red-500" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Pokemanager</h1>
          <p className="text-sm text-poke-red-100">Sua coleção de cartas TCG em um só lugar</p>
        </div>
        <div className="rounded-card bg-white p-6 shadow-xl">{children}</div>
      </div>
    </div>
  );
}
