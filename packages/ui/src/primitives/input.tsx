import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "rounded-lg border border-poke-ink-300 bg-white px-3 py-2 text-sm text-poke-ink-900",
        "placeholder:text-poke-ink-400 focus:border-poke-red-500 focus:outline-none",
        "dark:border-poke-ink-700 dark:bg-poke-ink-800 dark:text-white dark:placeholder:text-poke-ink-400",
        className,
      )}
      {...props}
    />
  );
});
