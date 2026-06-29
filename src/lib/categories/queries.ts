import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/supabase/types";

export type CategoryWithCount = Category & { count: number };

/**
 * Lista todas las categorías con el número de bookmarks de cada una.
 * Pensado para Server Components (lee desde el cliente de servidor).
 */
export async function listCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const supabase = await createClient();

  const [{ data: categories, error: catErr }, { data: counts, error: cntErr }] =
    await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("bookmarks").select("category_id"),
    ]);

  if (catErr) throw catErr;
  if (cntErr) throw cntErr;

  const byCat = new Map<string, number>();
  for (const row of counts ?? []) {
    if (row.category_id) {
      byCat.set(row.category_id, (byCat.get(row.category_id) ?? 0) + 1);
    }
  }

  return (categories ?? []).map((c) => ({
    ...c,
    count: byCat.get(c.id) ?? 0,
  }));
}

/** Número total de bookmarks (para el contador "Todas"). */
export async function countAllBookmarks(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("bookmarks")
    .select("*", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}
