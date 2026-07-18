"use client";

import { CardFrame, IconButton, type CardSheen } from "@pokeledger/ui";
import type { CardVariant, PortfolioCardDTO } from "../services/portfolio-queries";

export interface PortfolioCardTileProps {
  entry: PortfolioCardDTO;
  onZoom: (entry: PortfolioCardDTO) => void;
  onIncrement: (cardId: string, variant: CardVariant) => void;
  onDecrement: (cardId: string, variant: CardVariant) => void;
  isUpdating: boolean;
}

const SHEEN_BY_VARIANT: Record<CardVariant, CardSheen> = {
  NORMAL: null,
  FOIL: "foil",
  REVERSE_FOIL: "reverse",
};

export function PortfolioCardTile({
  entry,
  onZoom,
  onIncrement,
  onDecrement,
  isUpdating,
}: PortfolioCardTileProps) {
  const { card, variant, label, quantity } = entry;
  const versionName = `${card.name} (${label})`;

  return (
    <CardFrame
      imageUrl={card.smallImageUrl}
      imageAlt={versionName}
      owned={quantity > 0}
      badge={label}
      sheen={SHEEN_BY_VARIANT[variant]}
      onZoom={() => onZoom(entry)}
      zoomLabel={`Ver ${versionName} em tamanho grande`}
      overlay={
        <div className="flex flex-col gap-2">
          <p className="truncate text-xs font-medium text-poke-ink-700 dark:text-poke-ink-200">
            {card.name} · {card.number} · {label}
          </p>
          <div className="flex items-center justify-between gap-2">
            <IconButton
              aria-label={`Diminuir quantidade de ${versionName}`}
              onClick={() => onDecrement(card.id, variant)}
              disabled={isUpdating || quantity === 0}
            >
              −
            </IconButton>
            <span
              data-testid="card-quantity"
              aria-label={`Quantidade de ${versionName}`}
              className="min-w-6 text-center font-display text-lg font-semibold text-poke-ink-900 dark:text-white"
            >
              {quantity}
            </span>
            <IconButton
              aria-label={`Aumentar quantidade de ${versionName}`}
              onClick={() => onIncrement(card.id, variant)}
              disabled={isUpdating}
            >
              +
            </IconButton>
          </div>
        </div>
      }
    />
  );
}
