"use client";

import { Input, ProgressMeter } from "@pokeledger/ui";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCollections } from "../hooks/use-collections";
import type { CollectionProgressDTO } from "../services/portfolio-queries";

function matchesQuery(progress: CollectionProgressDTO, query: string): boolean {
  const { name, series, ptcgoCode } = progress.set;
  return [name, series, ptcgoCode ?? ""].some((field) => field.toLowerCase().includes(query));
}

export function CollectionsList() {
  const { data, isLoading, isError } = useCollections();
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!data) {
      return [];
    }
    if (!normalizedQuery) {
      return data;
    }
    return data.filter((progress) => matchesQuery(progress, normalizedQuery));
  }, [data, normalizedQuery]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-poke-ink-900 dark:text-white">
          Portfólio
        </h1>
        <Input
          type="search"
          aria-label="Filtrar coleções"
          placeholder="Filtrar por nome ou código..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full sm:w-72"
        />
      </div>

      {isLoading ? (
        <p className="text-poke-ink-500">Carregando coleções...</p>
      ) : isError || !data ? (
        <p className="text-poke-red-600">Não foi possível carregar as coleções.</p>
      ) : filtered.length === 0 ? (
        <p className="text-poke-ink-500 dark:text-poke-ink-300">
          Nenhuma coleção encontrada para “{query}”.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((progress) => (
            <Link
              key={progress.set.id}
              href={`/portfolio/${progress.set.id}`}
              className="rounded-card flex flex-col gap-3 border border-poke-ink-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-poke-ink-800 dark:bg-poke-ink-900"
            >
              <div className="flex items-center gap-3">
                <img
                  src={progress.set.logoUrl}
                  alt={progress.set.name}
                  className="h-10 max-w-[140px] object-contain"
                />
                <div className="min-w-0">
                  <p className="truncate font-medium text-poke-ink-900 dark:text-white">
                    {progress.set.name}
                  </p>
                  <p className="text-xs text-poke-ink-500 dark:text-poke-ink-300">
                    {progress.set.series}
                    {progress.set.ptcgoCode ? ` · ${progress.set.ptcgoCode}` : ""}
                  </p>
                </div>
              </div>

              <ProgressMeter
                value={progress.ownedCount}
                max={progress.totalCount}
                label={`${progress.set.name}: ${progress.ownedCount} de ${progress.totalCount} cartas`}
              />

              <div className="flex justify-between text-sm text-poke-ink-500 dark:text-poke-ink-300">
                <span>
                  {progress.ownedCount}/{progress.totalCount} cartas
                </span>
                <span>faltam {progress.missingCount}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
