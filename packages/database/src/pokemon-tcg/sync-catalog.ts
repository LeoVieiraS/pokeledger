import { prisma } from "../client";
import { normalizeCard, normalizeSet } from "./normalize";
import { PokemonTcgApiClient } from "./pokemon-tcg-client";

export interface SyncCatalogOptions {
  /** Quantos dos sets mais recentes verificar. Ignorado quando `allSets` é `true`. */
  setCount?: number;
  /** Verifica TODOS os sets disponíveis na API (paginado). Usado para backfill histórico. */
  allSets?: boolean;
  /** Chave opcional da Pokémon TCG API (aumenta o rate limit). */
  apiKey?: string;
  /**
   * Quando `true`, re-importa (upsert) as cartas de sets que já existem — usado pelo seed/backfill.
   * Quando `false` (padrão, usado pelo cron), só importa cartas de sets novos ou ainda sem cartas.
   */
  resyncExisting?: boolean;
  log?: (message: string) => void;
}

export interface SyncCatalogResult {
  /** Quantos sets recentes foram verificados. */
  setsChecked: number;
  /** Sets cujas cartas foram importadas nesta execução. */
  importedSets: { id: string; name: string; cardCount: number }[];
  /** Total de cartas importadas nesta execução. */
  cardsImported: number;
}

const DEFAULT_SET_COUNT = 8;
const noop = () => {};

/**
 * Sincroniza o catálogo (sets + cartas) com a Pokémon TCG API.
 *
 * É idempotente: sempre faz upsert dos sets mais recentes e, por padrão, só baixa as cartas de sets
 * que ainda não existem no banco. Assim, a execução diária do cron é barata (1 chamada à lista de
 * sets) e só faz trabalho pesado quando um set novo é lançado.
 */
export async function syncCatalog(options: SyncCatalogOptions = {}): Promise<SyncCatalogResult> {
  const setCount = options.setCount ?? DEFAULT_SET_COUNT;
  const log = options.log ?? noop;
  const client = new PokemonTcgApiClient(options.apiKey ?? process.env.POKEMON_TCG_API_KEY);

  let rawSets;
  if (options.allSets) {
    log("Buscando TODOS os sets na Pokémon TCG API...");
    rawSets = await client.fetchAllSets();
  } else {
    log(`Buscando os ${setCount} sets mais recentes na Pokémon TCG API...`);
    rawSets = await client.fetchLatestSets(setCount);
  }

  const importedSets: SyncCatalogResult["importedSets"] = [];
  let cardsImported = 0;

  for (const rawSet of rawSets) {
    const setRecord = normalizeSet(rawSet);

    const existing = await prisma.cardSet.findUnique({
      where: { id: setRecord.id },
      select: { id: true, _count: { select: { cards: true } } },
    });

    await prisma.cardSet.upsert({
      where: { id: setRecord.id },
      create: setRecord,
      update: setRecord,
    });

    const isNewOrEmpty = !existing || existing._count.cards === 0;

    if (!isNewOrEmpty && !options.resyncExisting) {
      continue;
    }

    log(`Sincronizando cartas da coleção "${setRecord.name}" (${setRecord.id})...`);
    const rawCards = await client.fetchCardsForSet(setRecord.id);
    const cardRecords = rawCards.map((rawCard) => normalizeCard(rawCard, setRecord.id));

    if (isNewOrEmpty) {
      // Set novo: inserção em lote (rápida) — nada a atualizar.
      await prisma.card.createMany({ data: cardRecords, skipDuplicates: true });
    } else {
      // Re-sync de set existente: upsert para refletir eventuais correções.
      for (const cardRecord of cardRecords) {
        await prisma.card.upsert({
          where: { id: cardRecord.id },
          create: cardRecord,
          update: cardRecord,
        });
      }
    }

    cardsImported += cardRecords.length;
    importedSets.push({ id: setRecord.id, name: setRecord.name, cardCount: cardRecords.length });
    log(`  -> ${cardRecords.length} cartas sincronizadas.`);
  }

  return { setsChecked: rawSets.length, importedSets, cardsImported };
}
