import { deriveCardVariants, type CardVariant } from "@pokeledger/domain";
import { prisma } from "../client";

export interface RepairOrphanVariantsResult {
  /** Total de itens de coleção verificados. */
  scanned: number;
  /** Itens cuja variant foi remapeada para uma variant válida da carta. */
  remapped: number;
  /** Itens mesclados a uma linha já existente da variant de destino (quantidades somadas). */
  merged: number;
}

const noop = () => {};

/**
 * Corrige posses "órfãs": `CollectionItem`s cuja `variant` não está entre as variants derivadas da
 * raridade da carta (ex.: linhas antigas com `NORMAL` numa carta Ex/Rare Holo/sem raridade). Sem
 * isso, a quantidade some do portfólio e não conta no progresso.
 *
 * Para cada órfão, remapeia para a primeira variant válida da carta (`card.variants[0]`, a impressão
 * "base"). Se já existir uma linha dessa variant de destino, soma as quantidades e remove o órfão
 * (respeitando a unique `[userId, cardId, variant]`). Idempotente.
 */
export async function repairOrphanVariants(
  log: (message: string) => void = noop,
): Promise<RepairOrphanVariantsResult> {
  const items = await prisma.collectionItem.findMany({
    select: {
      id: true,
      userId: true,
      cardId: true,
      variant: true,
      quantity: true,
      card: { select: { rarity: true } },
    },
  });

  let remapped = 0;
  let merged = 0;

  for (const item of items) {
    const validVariants = deriveCardVariants(item.card.rarity);

    const target = validVariants[0];

    if (!target || validVariants.includes(item.variant as CardVariant)) {
      continue;
    }

    const existingTarget = await prisma.collectionItem.findUnique({
      where: { userId_cardId_variant: { userId: item.userId, cardId: item.cardId, variant: target } },
    });

    if (existingTarget) {
      await prisma.$transaction([
        prisma.collectionItem.update({
          where: { id: existingTarget.id },
          data: { quantity: existingTarget.quantity + item.quantity },
        }),
        prisma.collectionItem.delete({ where: { id: item.id } }),
      ]);
      merged += 1;
      log(`Mesclado ${item.cardId} ${item.variant} -> ${target} (+${item.quantity}).`);
    } else {
      await prisma.collectionItem.update({
        where: { id: item.id },
        data: { variant: target },
      });
      remapped += 1;
      log(`Remapeado ${item.cardId} ${item.variant} -> ${target}.`);
    }
  }

  return { scanned: items.length, remapped, merged };
}
