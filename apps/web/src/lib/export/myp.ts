import type { ExportRow } from "@pokemanager/domain";

const MIN_PAD = 3;
const NUMERIC = /^\d+$/;

/**
 * Formats the collector number as MYP expects it, e.g. `121/088` or `007/088`.
 * Both parts are zero-padded to a minimum of 3 digits (or wider if the number
 * itself is longer, as with secret rares). Non-numeric numbers (promos such as
 * `TG12`) are left untouched while the total is still padded.
 */
function formatNumber(number: string, printedTotal: number): string {
  const total = String(printedTotal);
  const width = Math.max(MIN_PAD, total.length, NUMERIC.test(number) ? number.length : 0);
  const paddedTotal = total.padStart(width, "0");
  const paddedNumber = NUMERIC.test(number) ? number.padStart(width, "0") : number;

  return `${paddedNumber}/${paddedTotal}`;
}

/**
 * Builds a "compra por lista" import for the MYP site. Each line follows
 * `1 #<name> <SET_CODE> <number>/<total>` with a fixed quantity of 1. Rows whose
 * set has no MYP code are skipped, since they cannot be matched on import.
 */
export function buildMyp(rows: ExportRow[]): string {
  return rows
    .filter((row) => row.setCode)
    .map((row) => `1 #${row.name} ${row.setCode} ${formatNumber(row.number, row.printedTotal)}`)
    .join("\n");
}
