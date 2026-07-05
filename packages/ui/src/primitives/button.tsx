import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

const VARIANT_CLASSES = {
  primary:
    "bg-poke-red-500 text-white hover:bg-poke-red-600 focus-visible:outline-poke-red-500",
  secondary:
    "bg-poke-ink-900 text-white hover:bg-poke-ink-800 focus-visible:outline-poke-ink-700",
  outline:
    "border border-poke-ink-300 text-poke-ink-800 hover:bg-poke-ink-50 focus-visible:outline-poke-ink-500 dark:text-poke-ink-100 dark:border-poke-ink-700",
  ghost: "text-poke-ink-700 hover:bg-poke-ink-100 focus-visible:outline-poke-ink-500",
} as const;

export type ButtonVariant = keyof typeof VARIANT_CLASSES;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
});
