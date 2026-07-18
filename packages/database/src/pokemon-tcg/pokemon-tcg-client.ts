const BASE_URL = "https://api.pokemontcg.io/v2";
const PAGE_SIZE = 250;
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 500;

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
          throw new PokemonTcgApiError(
            `Pokémon TCG API retornou erro ${response.status} para ${path}`,
          );
        }

        return (await response.json()) as T;
      } catch (error) {
        lastError = error;

        if (attempt < MAX_ATTEMPTS) {
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
        }
      }
    }

    throw new PokemonTcgApiError(
      `Falha ao consultar a Pokémon TCG API em ${path}: ${String(lastError)}`,
    );
  }
}
