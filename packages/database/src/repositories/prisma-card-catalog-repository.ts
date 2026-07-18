import { deriveCardVariants } from "@pokeledger/domain";
import type { Card, CardCatalogRepository, CardSet } from "@pokeledger/domain";
import type { PrismaClient } from "../client";

export class PrismaCardCatalogRepository implements CardCatalogRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async listSets(): Promise<CardSet[]> {
    const records = await this.prisma.cardSet.findMany({ orderBy: { releaseDate: "desc" } });
    return records.map(toDomainCardSet);
  }

  async getSetById(setId: string): Promise<CardSet | null> {
    const record = await this.prisma.cardSet.findUnique({ where: { id: setId } });
    return record ? toDomainCardSet(record) : null;
  }

  async listCardsBySet(setId: string): Promise<Card[]> {
    const records = await this.prisma.card.findMany({ where: { setId } });
    return records.map(toDomainCard);
  }

  async listAllCards(): Promise<Card[]> {
    const records = await this.prisma.card.findMany();
    return records.map(toDomainCard);
  }

  async getCardById(cardId: string): Promise<Card | null> {
    const record = await this.prisma.card.findUnique({ where: { id: cardId } });
    return record ? toDomainCard(record) : null;
  }
}

interface PrismaCardSetRecord {
  id: string;
  name: string;
  series: string;
  releaseDate: string;
  printedTotal: number;
  ptcgoCode: string | null;
  logoUrl: string;
  symbolUrl: string;
}

function toDomainCardSet(record: PrismaCardSetRecord): CardSet {
  return {
    id: record.id,
    name: record.name,
    series: record.series,
    releaseDate: record.releaseDate,
    printedTotal: record.printedTotal,
    ptcgoCode: record.ptcgoCode,
    images: { logo: record.logoUrl, symbol: record.symbolUrl },
  };
}

interface PrismaCardRecord {
  id: string;
  setId: string;
  number: string;
  name: string;
  rarity: string | null;
  smallImageUrl: string;
  largeImageUrl: string;
}

function toDomainCard(record: PrismaCardRecord): Card {
  return {
    id: record.id,
    setId: record.setId,
    number: record.number,
    name: record.name,
    images: { small: record.smallImageUrl, large: record.largeImageUrl },
    rarity: record.rarity,
    variants: deriveCardVariants(record.rarity),
  };
}
