import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tag } from "@/lib/supabase/types";

export type TagWithCount = Pick<Tag, "id" | "name"> & { count: number };

/**
 * Lista las etiquetas con cuántos bookmarks las usan, ordenadas por uso
 * (descendente) y luego por nombre. Para el "tag cloud" del sidebar.
 */
export async function listTagsWithCounts(): Promise<TagWithCount[]> {
  const supabase = await createClient();

  const [{ data: tags, error: tagErr }, { data: links, error: linkErr }] =
    await Promise.all([
      supabase.from("tags").select("id, name"),
      supabase.from("bookmark_tags").select("tag_id"),
    ]);

  if (tagErr) throw tagErr;
  if (linkErr) throw linkErr;

  const counts = new Map<string, number>();
  for (const row of links ?? []) {
    counts.set(row.tag_id, (counts.get(row.tag_id) ?? 0) + 1);
  }

  return (tags ?? [])
    .map((t) => ({ ...t, count: counts.get(t.id) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
}
