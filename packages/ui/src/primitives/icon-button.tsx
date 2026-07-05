import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        "bg-poke-ink-900 text-lg font-bold text-white transition-transform",
        "hover:bg-poke-ink-800 active:scale-95",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-poke-ink-700",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
        className,
      )}
      {...props}
    />
  );
});
