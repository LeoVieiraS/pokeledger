"use client";

import Link from "next/link";
import { useState } from "react";
import { usePortfolio } from "../hooks/use-portfolio";
import { useUpdateCardQuantity } from "../hooks/use-update-card-quantity";
import type { PortfolioCardDTO } from "../services/portfolio-queries";
import { CardZoomModal } from "./card-zoom-modal";
import { ExportControls } from "./export-controls";
import { PortfolioCardTile } from "./portfolio-card-tile";

export interface PortfolioDetailViewProps {
  setId: string;
}

export function PortfolioDetailView({ setId }: PortfolioDetailViewProps) {
  const { data, isLoading, isError } = usePortfolio(setId);
  const { increment, decrement } = useUpdateCardQuantity(setId);
  const [zoomedEntry, setZoomedEntry] = useState<PortfolioCardDTO | null>(null);

  if (isLoading) {
    return <p className="text-poke-ink-500">Carregando cartas...</p>;
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-poke-red-600">Não foi possível carregar esta coleção.</p>
        <Link href="/portfolio" className="text-sm font-semibold text-poke-red-600 hover:underline">
          Voltar ao portfólio
        </Link>
      </div>
    );
  }

  const isUpdatingCard = (cardId: string, variant: string) => {
    const matches = (variables?: { cardId: string; variant: string }) =>
      variables?.cardId === cardId && variables.variant === variant;
    return (
      (increment.isPending && matches(increment.variables)) ||
      (decrement.isPending && matches(decrement.variables))
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <img src={data.set.logoUrl} alt={data.set.name} className="h-12 max-w-[200px] object-contain" />
        <div>
          <h1 className="font-display text-2xl font-bold text-poke-ink-900 dark:text-white">
            {data.set.name}
          </h1>
          <p className="text-sm text-poke-ink-500 dark:text-poke-ink-300">{data.set.series}</p>
        </div>
      </div>

      <ExportControls setId={setId} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {data.cards.map((entry) => (
          <PortfolioCardTile
            key={`${entry.card.id}:${entry.variant}`}
            entry={entry}
            onZoom={setZoomedEntry}
            onIncrement={(cardId, variant) => increment.mutate({ cardId, variant })}
            onDecrement={(cardId, variant) => decrement.mutate({ cardId, variant })}
            isUpdating={isUpdatingCard(entry.card.id, entry.variant)}
          />
        ))}
      </div>

      <CardZoomModal entry={zoomedEntry} onClose={() => setZoomedEntry(null)} />
    </div>
  );
}
