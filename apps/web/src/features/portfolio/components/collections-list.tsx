"use client";

import { ProgressMeter } from "@pokemanager/ui";
import Link from "next/link";
import { useCollections } from "../hooks/use-collections";

export function CollectionsList() {
  const { data, isLoading, isError } = useCollections();

  if (isLoading) {
    return <p className="text-poke-ink-500">Carregando coleções...</p>;
  }

  if (isError || !data) {
    return <p className="text-poke-red-600">Não foi possível carregar as coleções.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {data.map((progress) => (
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
  );
}
