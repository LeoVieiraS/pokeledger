const BASE_URL = "https://api.pokemontcg.io/v2";
const PAGE_SIZE = 250;
// A pokemontcg.io devolve 500 esporádico mesmo em requisições válidas, então o backoff precisa ser
// exponencial e tolerante: com 6 tentativas o pior caso espera ~31s antes de desistir.
const MAX_ATTEMPTS = 6;
const RETRY_DELAY_MS = 1000;
const MAX_RETRY_DELAY_MS = 16_000;

export interface PokemonTcgSet {
  readonly id: string;
  readonly name: string;
  readonly series: string;
  readonly releaseDate: string;
  readonly printedTotal: number;
  readonly ptcgoCode?: string;
  readonly images: { readonly logo: string; readonly symbol: string };
}

export interface PokemonTcgCard {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly rarity?: string;
  readonly images: { readonly small: string; readonly large: string };
}

export class PokemonTcgApiError extends Error {}

/** Erro que não deve ser retentado (4xx que não 429). */
class NonRetryableError extends Error {}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Backoff exponencial com jitter, para não sincronizar retries em rajada. */
function backoffDelayMs(attempt: number): number {
  const base = Math.min(RETRY_DELAY_MS * 2 ** (attempt - 1), MAX_RETRY_DELAY_MS);
  return base + Math.random() * (base / 2);
}

export class PokemonTcgApiClient {
  constructor(private readonly apiKey?: string) {}

  async fetchLatestSets(limit: number): Promise<PokemonTcgSet[]> {
    const data = await this.getJson<{ data: PokemonTcgSet[] }>(
      `/sets?orderBy=-releaseDate&pageSize=${limit}`,
    );
    return data.data;
  }

  async fetchAllSets(): Promise<PokemonTcgSet[]> {
    const sets: PokemonTcgSet[] = [];
    let page = 1;

    for (;;) {
      const data = await this.getJson<{ data: PokemonTcgSet[] }>(
        `/sets?orderBy=-releaseDate&pageSize=${PAGE_SIZE}&page=${page}`,
      );

      sets.push(...data.data);

      if (data.data.length < PAGE_SIZE) {
        break;
      }

      page += 1;
    }

    return sets;
  }

  async fetchCardsForSet(setId: string): Promise<PokemonTcgCard[]> {
    const cards: PokemonTcgCard[] = [];
    let page = 1;

    for (;;) {
      const data = await this.getJson<{ data: PokemonTcgCard[] }>(
        `/cards?q=set.id:${setId}&pageSize=${PAGE_SIZE}&page=${page}&orderBy=number`,
      );

      cards.push(...data.data);

      if (data.data.length < PAGE_SIZE) {
        break;
      }

      page += 1;
    }

    return cards;
  }

  private async getJson<T>(path: string): Promise<T> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      try {
        const response = await fetch(`${BASE_URL}${path}`, {
          headers: this.apiKey ? { "X-Api-Key": this.apiKey } : undefined,
        });

        if (response.status === 429 || response.status >= 500) {
          throw new PokemonTcgApiError(`Pokémon TCG API respondeu ${response.status}`);
        }

        if (!response.ok) {
          // 4xx (exceto 429) não melhora com retry — falha imediatamente.
          throw new NonRetryableError(
            `Pokémon TCG API retornou erro ${response.status} para ${path}`,
          );
        }

        return (await response.json()) as T;
      } catch (error) {
        if (error instanceof NonRetryableError) {
          throw new PokemonTcgApiError(error.message);
        }

        lastError = error;

        if (attempt < MAX_ATTEMPTS) {
          await sleep(backoffDelayMs(attempt));
        }
      }
    }

    throw new PokemonTcgApiError(
      `Falha ao consultar a Pokémon TCG API em ${path} após ${MAX_ATTEMPTS} tentativas: ${String(lastError)}`,
    );
  }
}
