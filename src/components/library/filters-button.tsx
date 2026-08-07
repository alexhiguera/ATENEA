"use client";

import { useFiltersSheet } from "@/components/layout/app-shell";

/**
 * Abre la hoja de categorías, listas y etiquetas. Solo en móvil: en escritorio
 * esas opciones están siempre visibles en la sidebar.
 *
 * Vive en la biblioteca y no en la tab bar porque filtrar es una acción
 * contextual de esta pantalla; la tab bar solo lleva destinos globales.
 */
export function FiltersButton() {
  const sheet = useFiltersSheet();
  if (!sheet) return null;

  return (
    <button
      type="button"
      onClick={() => sheet.setOpen(!sheet.open)}
      aria-expanded={sheet.open}
      aria-label="Filtros"
      className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-[10px] border border-line bg-panel text-txt-dim transition-colors hover:border-neon-dim hover:text-neon md:hidden"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 6h16M7 12h10M10 18h4" />
      </svg>
    </button>
  );
}
