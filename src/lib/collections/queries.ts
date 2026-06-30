import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Collection } from "@/lib/supabase/types";

export type CollectionWithCount = Collection & { count: number };

/**
 * Lista las colecciones del usuario con cuántas webs contiene cada una,
 * ordenadas por nombre. Para la sección "Listas" del sidebar.
 */
export async function listCollectionsWithCounts(): Promise<
  CollectionWithCount[]
> {
  const supabase = await createClient();

  const [
    { data: collections, error: colErr },
    { data: links, error: linkErr },
  ] = await Promise.all([
    supabase.from("collections").select("*").order("name"),
    supabase.from("collection_bookmarks").select("collection_id"),
  ]);

  if (colErr) throw colErr;
  if (linkErr) throw linkErr;

  const counts = new Map<string, number>();
  for (const row of links ?? []) {
    counts.set(row.collection_id, (counts.get(row.collection_id) ?? 0) + 1);
  }

  return (collections ?? []).map((c) => ({
    ...c,
    count: counts.get(c.id) ?? 0,
  }));
}
