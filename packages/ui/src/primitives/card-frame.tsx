import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cn } from "../cn";

export type CardSheen = "foil" | "reverse" | null;

export interface CardFrameProps extends HTMLAttributes<HTMLDivElement> {
  imageUrl: string;
  imageAlt: string;
  owned?: boolean;
  overlay?: ReactNode;
  onZoom?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"];
  zoomLabel: string;
  /** Selo exibido sobre a imagem, ex.: nome da versão ("Reverse Foil"). */
  badge?: ReactNode;
  /** Brilho holográfico sobre a imagem para diferenciar versões foil. */
  sheen?: CardSheen;
}

const SHEEN_CLASSES: Record<"foil" | "reverse", string> = {
  foil: "bg-[linear-gradient(115deg,rgba(255,255,255,0)_35%,rgba(56,189,248,0.55)_50%,rgba(255,255,255,0)_65%)] opacity-70",
  reverse:
    "bg-[linear-gradient(115deg,rgba(236,72,153,0.55)_0%,rgba(168,85,247,0.45)_35%,rgba(56,189,248,0.5)_65%,rgba(16,185,129,0.5)_100%)] opacity-60",
};

export function CardFrame({
  imageUrl,
  imageAlt,
  owned = true,
  overlay,
  onZoom,
  zoomLabel,
  badge,
  sheen = null,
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
        {sheen && owned ? (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 mix-blend-overlay",
              SHEEN_CLASSES[sheen],
            )}
          />
        ) : null}
        {badge ? (
          <span className="absolute left-1 top-1 rounded-full bg-poke-ink-900/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
            {badge}
          </span>
        ) : null}
      </button>
      {overlay ? <div className="p-2">{overlay}</div> : null}
    </div>
  );
}
