"use client";

import { Modal } from "@pokemanager/ui";
import type { PortfolioCardDTO } from "../services/portfolio-queries";

export interface CardZoomModalProps {
  entry: PortfolioCardDTO | null;
  onClose: () => void;
}

export function CardZoomModal({ entry, onClose }: CardZoomModalProps) {
  return (
    <Modal
      open={entry !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title={entry?.card.name ?? ""}
    >
      {entry ? (
        <div className="flex flex-col items-center gap-3">
          <img
            src={entry.card.largeImageUrl}
            alt={entry.card.name}
            className="aspect-[5/7] max-h-[70vh] w-full object-contain"
          />
          <p className="text-sm text-poke-ink-500 dark:text-poke-ink-300">
            Número {entry.card.number} · Você possui {entry.quantity}{" "}
            {entry.quantity === 1 ? "cópia" : "cópias"}
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
