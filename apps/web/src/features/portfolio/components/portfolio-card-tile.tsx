"use client";

import { CardFrame, IconButton } from "@pokemanager/ui";
import type { PortfolioCardDTO } from "../services/portfolio-queries";

export interface PortfolioCardTileProps {
  entry: PortfolioCardDTO;
  onZoom: (entry: PortfolioCardDTO) => void;
  onIncrement: (cardId: string) => void;
  onDecrement: (cardId: string) => void;
  isUpdating: boolean;
}

export function PortfolioCardTile({
  entry,
  onZoom,
  onIncrement,
  onDecrement,
  isUpdating,
}: PortfolioCardTileProps) {
  const { card, quantity } = entry;

  return (
    <CardFrame
      imageUrl={card.smallImageUrl}
      imageAlt={card.name}
      owned={quantity > 0}
      onZoom={() => onZoom(entry)}
      zoomLabel={`Ver ${card.name} em tamanho grande`}
      overlay={
        <div className="flex flex-col gap-2">
          <p className="truncate text-xs font-medium text-poke-ink-700 dark:text-poke-ink-200">
            {card.name} · {card.number}
          </p>
          <div className="flex items-center justify-between gap-2">
            <IconButton
              aria-label={`Diminuir quantidade de ${card.name}`}
              onClick={() => onDecrement(card.id)}
              disabled={isUpdating || quantity === 0}
            >
              −
            </IconButton>
            <span
              data-testid="card-quantity"
              aria-label={`Quantidade de ${card.name}`}
              className="min-w-6 text-center font-display text-lg font-semibold text-poke-ink-900 dark:text-white"
            >
              {quantity}
            </span>
            <IconButton
              aria-label={`Aumentar quantidade de ${card.name}`}
              onClick={() => onIncrement(card.id)}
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
