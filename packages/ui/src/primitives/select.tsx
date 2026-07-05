import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "../cn";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, ...props },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(
        "rounded-lg border border-poke-ink-300 bg-white px-2 py-1.5 text-sm text-poke-ink-900",
        "focus:border-poke-red-500 focus:outline-none",
        "dark:border-poke-ink-700 dark:bg-poke-ink-800 dark:text-white",
        className,
      )}
      {...props}
    />
  );
});
