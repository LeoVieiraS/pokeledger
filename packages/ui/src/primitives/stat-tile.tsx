import type { ReactNode } from "react";
import { cn } from "../cn";

export interface StatTileProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  className?: string;
}

export function StatTile({ label, value, icon, className }: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-card flex items-center gap-4 border border-poke-ink-100 bg-white p-5 shadow-sm",
        "dark:border-poke-ink-800 dark:bg-poke-ink-900",
        className,
      )}
    >
      {icon ? (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-poke-red-50 text-poke-red-500 dark:bg-poke-red-900/40">
          {icon}
        </div>
      ) : null}
      <div>
        <p className="text-sm text-poke-ink-500 dark:text-poke-ink-300">{label}</p>
        <p className="font-display text-3xl font-semibold text-poke-ink-900 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}
