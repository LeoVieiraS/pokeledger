export type CardVariant = "NORMAL" | "FOIL" | "REVERSE_FOIL";

export const CARD_VARIANTS: readonly CardVariant[] = ["NORMAL", "FOIL", "REVERSE_FOIL"];

export const CARD_VARIANT_LABELS: Record<CardVariant, string> = {
  NORMAL: "Normal",
  FOIL: "Foil",
  REVERSE_FOIL: "Reverse Foil",
};

/**
 * Deriva as versões de acabamento (foils) disponíveis de uma carta a partir da sua raridade,
 * usando as convenções do TCG de Pokémon:
 * - Cartas não-holo (Common/Uncommon/Rare) são impressas em versão normal e reverse holo.
 * - Rare Holo é impressa em holo e reverse holo.
 * - Demais raridades (Ex, GX, V, Double Rare, Ultra Rare, secretas, etc.) têm uma única versão foil.
 * - Raridade desconhecida/ausente cai no fallback de versão única foil: nos sets recentes as cartas
 *   sem raridade são as de numeração alta (secretas/alt-art/ex), sempre foil.
 *
 * Tabela central e ajustável: alterar aqui reflete em catálogo, progresso e portfólio.
 */
export function deriveCardVariants(rarity: string | null): CardVariant[] {
  const normalized = rarity?.trim().toLowerCase() ?? null;

  switch (normalized) {
    case "common":
    case "uncommon":
    case "rare":
      return ["NORMAL", "REVERSE_FOIL"];
    case "rare holo":
      return ["FOIL", "REVERSE_FOIL"];
    default:
      return ["FOIL"];
  }
}

export function isValidVariantForRarity(rarity: string | null, variant: CardVariant): boolean {
  return deriveCardVariants(rarity).includes(variant);
}

export function cardVariantLabel(variant: CardVariant): string {
  return CARD_VARIANT_LABELS[variant];
}
