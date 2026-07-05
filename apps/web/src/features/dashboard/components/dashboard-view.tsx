"use client";

import { ProgressMeter, StatTile } from "@pokemanager/ui";
import Link from "next/link";
import { useDashboard } from "../hooks/use-dashboard";

export function DashboardView() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return <p className="text-poke-ink-500">Carregando seu dashboard...</p>;
  }

  if (isError || !data) {
    return <p className="text-poke-red-600">Não foi possível carregar o dashboard.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatTile label="Cartas na coleção" value={data.totalCardsOwned} />
        <StatTile label="Cartas disponíveis no catálogo" value={data.totalCardsAvailable} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-poke-ink-900 dark:text-white">
          Coleções em andamento
        </h2>

        {data.collectionsInProgress.length === 0 ? (
          <p className="text-sm text-poke-ink-500 dark:text-poke-ink-300">
            Você ainda não começou nenhuma coleção. Explore o portfólio e comece a marcar suas
            cartas!
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {data.collectionsInProgress.map((progress) => (
              <Link
                key={progress.set.id}
                href={`/portfolio/${progress.set.id}`}
                className="rounded-card flex items-center gap-4 border border-poke-ink-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-poke-ink-800 dark:bg-poke-ink-900"
              >
                <img
                  src={progress.set.symbolUrl}
                  alt=""
                  aria-hidden
                  className="h-8 w-8 shrink-0 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-poke-ink-900 dark:text-white">
                    {progress.set.name}
                  </p>
                  <ProgressMeter
                    value={progress.ownedCount}
                    max={progress.totalCount}
                    label={`${progress.set.name}: ${progress.ownedCount} de ${progress.totalCount} cartas`}
                    className="mt-2"
                  />
                </div>
                <div className="shrink-0 text-right text-sm text-poke-ink-500 dark:text-poke-ink-300">
                  <p className="font-semibold text-poke-ink-900 dark:text-white">
                    {progress.ownedCount}/{progress.totalCount}
                  </p>
                  <p>faltam {progress.missingCount}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
