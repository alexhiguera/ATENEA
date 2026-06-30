import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Bookmark, Category, Tag } from "@/lib/supabase/types";
import { buildTsQuery } from "./search";

/** Bookmark con su categoría resuelta (join) y sus etiquetas. */
export type BookmarkWithCategory = Bookmark & {
  category: Pick<Category, "id" | "name" | "slug" | "color"> | null;
  tags: Pick<Tag, "id" | "name">[];
};

export type BookmarkFilters = {
  categoryId?: string;
  /** Nombre (normalizado) de la etiqueta por la que filtrar. */
  tagName?: string;
  /** Texto de búsqueda full-text. */
  q?: string;
  /** Limita a las entradas marcadas como favoritas. */
  favorite?: boolean;
  /** Limita a las entradas de una colección (lista). */
  collectionId?: string;
};

type RawRow = Bookmark & {
  category: Pick<Category, "id" | "name" | "slug" | "color"> | null;
  bookmark_tags: { tags: Pick<Tag, "id" | "name"> | null }[] | null;
};

/**
 * Lista los bookmarks (más recientes primero) con su categoría y etiquetas,
 * aplicando los filtros combinables de categoría, etiqueta y búsqueda.
 * Pensado para Server Components. La ordenación final se decide en el cliente.
 */
export async function listBookmarks(
  filters: BookmarkFilters = {},
): Promise<BookmarkWithCategory[]> {
  const supabase = await createClient();

  // Filtros por relación (etiqueta, colección): resolvemos primero los ids de
  // bookmark que cumplen cada uno y los intersecamos, así el select principal
  // sigue cargando TODAS las etiquetas de cada bookmark.
  const idSets: string[][] = [];

  if (filters.tagName) {
    const { data: links, error } = await supabase
      .from("bookmark_tags")
      .select("bookmark_id, tags!inner(name)")
      .eq("tags.name", filters.tagName);
    if (error) throw error;
    const rows = (links ?? []) as unknown as { bookmark_id: string }[];
    idSets.push([...new Set(rows.map((r) => r.bookmark_id))]);
  }

  if (filters.collectionId) {
    const { data: links, error } = await supabase
      .from("collection_bookmarks")
      .select("bookmark_id")
      .eq("collection_id", filters.collectionId);
    if (error) throw error;
    idSets.push([...new Set((links ?? []).map((r) => r.bookmark_id))]);
  }

  let restrictIds: string[] | null = null;
  if (idSets.length > 0) {
    // Intersección de todos los conjuntos de restricción.
    restrictIds = idSets.reduce((acc, set) => {
      const allowed = new Set(set);
      return acc.filter((id) => allowed.has(id));
    });
    if (restrictIds.length === 0) return [];
  }

  let query = supabase
    .from("bookmarks")
    .select(
      "*, category:categories(id, name, slug, color), bookmark_tags(tags(id, name))",
    )
    .order("created_at", { ascending: false });

  if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters.favorite) query = query.eq("is_favorite", true);
  if (restrictIds) query = query.in("id", restrictIds);
  if (filters.q) {
    const tsquery = buildTsQuery(filters.q);
    if (tsquery) {
      query = query.textSearch("search_tsv", tsquery, { config: "simple" });
    }
  }

  const { data, error } = await query;
  if (error) throw error;

  return ((data ?? []) as unknown as RawRow[]).map(
    ({ bookmark_tags, ...row }) => ({
      ...row,
      tags: (bookmark_tags ?? [])
        .map((bt) => bt.tags)
        .filter((t): t is Pick<Tag, "id" | "name"> => Boolean(t)),
    }),
  );
}
