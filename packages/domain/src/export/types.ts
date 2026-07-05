export type ExportScope = "all" | "owned" | "missing";

export interface ExportRow {
  readonly collectionName: string;
  readonly name: string;
  readonly code: string;
  readonly owned: boolean;
  /** MYP set code (pokemontcg.io ptcgoCode), e.g. "POR". Null when the set has none. */
  readonly setCode: string | null;
  readonly number: string;
  readonly printedTotal: number;
}

export interface ExportCollectionInput {
  readonly userId: string;
  readonly setId?: string;
  readonly scope: ExportScope;
}
