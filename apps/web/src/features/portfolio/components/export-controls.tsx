"use client";

import { useState } from "react";
import type { ExportScope } from "@pokemanager/domain";
import { Select } from "@pokemanager/ui";

export interface ExportControlsProps {
  setId: string;
}

const SCOPE_OPTIONS: { value: ExportScope; label: string }[] = [
  { value: "all", label: "Todas as cartas" },
  { value: "owned", label: "Somente as que possuo" },
  { value: "missing", label: "Somente as que faltam" },
];

export function ExportControls({ setId }: ExportControlsProps) {
  const [format, setFormat] = useState<"csv" | "pdf" | "myp">("csv");
  const [scope, setScope] = useState<ExportScope>("all");

  const href = `/api/export?format=${format}&scope=${scope}&setId=${encodeURIComponent(setId)}`;

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-card border border-poke-ink-100 bg-white p-4 shadow-sm dark:border-poke-ink-800 dark:bg-poke-ink-900">
      <div className="flex flex-col gap-1">
        <label htmlFor="export-scope" className="text-xs font-medium text-poke-ink-500">
          O que exportar
        </label>
        <Select
          id="export-scope"
          value={scope}
          onChange={(event) => setScope(event.target.value as ExportScope)}
        >
          {SCOPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="export-format" className="text-xs font-medium text-poke-ink-500">
          Formato
        </label>
        <Select
          id="export-format"
          value={format}
          onChange={(event) => setFormat(event.target.value as "csv" | "pdf" | "myp")}
        >
          <option value="csv">CSV</option>
          <option value="pdf">PDF</option>
          <option value="myp">MYP (compra por lista)</option>
        </Select>
      </div>

      <a
        href={href}
        className="inline-flex items-center justify-center rounded-full bg-poke-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-poke-red-600"
      >
        Exportar
      </a>
    </div>
  );
}
