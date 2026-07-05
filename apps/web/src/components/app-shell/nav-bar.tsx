"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@pokemanager/ui";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/portfolio", label: "Portfólio" },
];

export interface NavBarProps {
  userName: string;
}

export function NavBar({ userName }: NavBarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-poke-ink-100 bg-white/95 backdrop-blur dark:border-poke-ink-800 dark:bg-poke-ink-900/95">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-poke-ink-900 bg-white">
            <div className="h-3 w-3 rounded-full border border-poke-ink-900 bg-poke-red-500" />
          </div>
          <span className="font-display text-lg font-bold text-poke-ink-900 dark:text-white">
            Pokemanager
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                pathname.startsWith(link.href)
                  ? "bg-poke-red-500 text-white"
                  : "text-poke-ink-700 hover:bg-poke-ink-100 dark:text-poke-ink-200 dark:hover:bg-poke-ink-800",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-poke-ink-500 sm:inline dark:text-poke-ink-300">
            {userName}
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-full border border-poke-ink-300 px-3 py-1.5 text-sm font-medium text-poke-ink-700 transition-colors hover:bg-poke-ink-100 dark:border-poke-ink-700 dark:text-poke-ink-200 dark:hover:bg-poke-ink-800"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
