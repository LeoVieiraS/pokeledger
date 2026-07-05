import type { ExportRow } from "@pokemanager/domain";

const HEADER = ["Coleção", "Nome", "Código", "Possui"];

function escapeCsvField(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function buildCsv(rows: ExportRow[]): string {
  const lines = [
    HEADER,
    ...rows.map((row) => [row.collectionName, row.name, row.code, row.owned ? "Sim" : "Não"]),
  ];

  return lines.map((line) => line.map(escapeCsvField).join(",")).join("\r\n");
}
