import type { ReactNode } from "react";
import { cn } from "../cn";

const TONE_CLASSES = {
  owned: "bg-poke-success-500/15 text-poke-success-500",
  missing: "bg-poke-ink-100 text-poke-ink-500 dark:bg-poke-ink-800 dark:text-poke-ink-300",
  accent: "bg-poke-yellow-500 text-poke-ink-900",
} as const;

export interface BadgeProps {
  tone?: keyof typeof TONE_CLASSES;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "missing", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
