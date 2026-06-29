/**
 * Búsqueda y ordenación puras de bookmarks (sin red ni DB). Testeable.
 */

import { displayHost } from "./url";

export type SortKey = "recent" | "alpha" | "category";
export const DEFAULT_SORT: SortKey = "recent";

export function isSortKey(value: string): value is SortKey {
  return value === "recent" || value === "alpha" || value === "category";
}

/**
 * Construye una `tsquery` de prefijo a partir del texto del usuario:
 * "git box" → "git:* & box:*". Limpia caracteres que romperían la sintaxis.
 * Devuelve "" si no hay términos (el llamante debe omitir el filtro).
 */
export function buildTsQuery(q: string): string {
  return q
    .trim()
    .split(/\s+/)
    .map((term) => term.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((term) => term.length > 0)
    .map((term) => `${term}:*`)
    .join(" & ");
}

type Sortable = {
  title: string | null;
  url: string;
  created_at: string;
  category: { name: string } | null;
};

function titleOf(b: Sortable): string {
  return b.title?.trim() || displayHost(b.url);
}

const byTitle = (a: Sortable, b: Sortable) =>
  titleOf(a).localeCompare(titleOf(b), "es", { sensitivity: "base" });

/** Ordena una copia de la lista según la clave dada (no muta el original). */
export function sortBookmarks<T extends Sortable>(
  list: T[],
  sort: SortKey,
): T[] {
  const copy = [...list];

  switch (sort) {
    case "alpha":
      return copy.sort(byTitle);
    case "category":
      // "Sin categoría" (￿) al final; desempate alfabético por título.
      return copy.sort((a, b) => {
        const ca = a.category?.name ?? "￿";
        const cb = b.category?.name ?? "￿";
        const c = ca.localeCompare(cb, "es", { sensitivity: "base" });
        return c !== 0 ? c : byTitle(a, b);
      });
    default:
      return copy.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
}
