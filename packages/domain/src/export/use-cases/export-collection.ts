import { NotFoundError } from "../../errors";
import type { Card } from "../../card-catalog/entities/card";
import type { CardSet } from "../../card-catalog/entities/card-set";
import type { CardCatalogRepository } from "../../card-catalog/ports/card-catalog-repository";
import type { CollectionRepository } from "../../collection/ports/collection-repository";
import type { ExportCollectionInput, ExportRow } from "../types";

export class ExportCollection {
  constructor(
    private readonly cardCatalogRepository: CardCatalogRepository,
    private readonly collectionRepository: CollectionRepository,
  ) {}

  async execute(input: ExportCollectionInput): Promise<ExportRow[]> {
    const [sets, cards, items] = await Promise.all([
      this.cardCatalogRepository.listSets(),
      input.setId
        ? this.cardCatalogRepository.listCardsBySet(input.setId)
        : this.cardCatalogRepository.listAllCards(),
      this.collectionRepository.listByUser(input.userId),
    ]);

    if (input.setId && !sets.some((set) => set.id === input.setId)) {
      throw new NotFoundError("Coleção não encontrada");
    }

    const setsById = new Map<string, CardSet>(sets.map((set) => [set.id, set]));
    // Exportação é por carta (não por versão): a carta é "possuída" se qualquer versão tem quantidade.
    const ownedCardIds = new Set(
      items.filter((item) => item.quantity > 0).map((item) => item.cardId),
    );

    return [...cards]
      .sort(sortByCollectionThenNumber(setsById))
      .map((card) => this.toRow(card, setsById, ownedCardIds))
      .filter((row) => matchesScope(row, input.scope));
  }

  private toRow(
    card: Card,
    setsById: Map<string, CardSet>,
    ownedCardIds: ReadonlySet<string>,
  ): ExportRow {
    const set = setsById.get(card.setId);
    const owned = ownedCardIds.has(card.id);

    return {
      collectionName: set?.name ?? "Desconhecida",
      name: card.name,
      code: set ? `${card.number}/${set.printedTotal}` : card.number,
      owned,
      setCode: set?.ptcgoCode ?? null,
      number: card.number,
      printedTotal: set?.printedTotal ?? 0,
    };
  }
}

function sortByCollectionThenNumber(setsById: Map<string, CardSet>) {
  return (a: Card, b: Card) => {
    const setA = setsById.get(a.setId)?.name ?? "";
    const setB = setsById.get(b.setId)?.name ?? "";

    if (setA !== setB) {
      return setA.localeCompare(setB);
    }

    return a.number.localeCompare(b.number, undefined, { numeric: true });
  };
}

function matchesScope(row: ExportRow, scope: ExportCollectionInput["scope"]): boolean {
  if (scope === "owned") {
    return row.owned;
  }

  if (scope === "missing") {
    return !row.owned;
  }

  return true;
}
