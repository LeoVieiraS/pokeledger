import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cn } from "../cn";

export interface CardFrameProps extends HTMLAttributes<HTMLDivElement> {
  imageUrl: string;
  imageAlt: string;
  owned?: boolean;
  overlay?: ReactNode;
  onZoom?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"];
  zoomLabel: string;
}

export function CardFrame({
  imageUrl,
  imageAlt,
  owned = true,
  overlay,
  onZoom,
  zoomLabel,
  className,
  ...props
}: CardFrameProps) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-card border border-poke-ink-100 bg-white shadow-sm",
        "dark:border-poke-ink-800 dark:bg-poke-ink-800",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        onClick={onZoom}
        aria-label={zoomLabel}
        className={cn(
          "group relative aspect-[5/7] w-full overflow-hidden bg-poke-ink-50 transition-transform",
          "hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-poke-red-500",
          "dark:bg-poke-ink-900",
        )}
      >
        <img
          src={imageUrl}
          alt={imageAlt}
          loading="lazy"
          className={cn(
            "h-full w-full object-contain transition-all",
            !owned && "opacity-35 grayscale",
          )}
        />
      </button>
      {overlay ? <div className="p-2">{overlay}</div> : null}
    </div>
  );
}
