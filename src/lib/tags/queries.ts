import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tag } from "@/lib/supabase/types";

export type TagWithCount = Pick<Tag, "id" | "name"> & { count: number };

/**
 * Lista las etiquetas que usa el usuario con cuántos bookmarks las llevan,
 * ordenadas por uso (descendente) y luego por nombre. Para el "tag cloud".
 *
 * Se deriva de `bookmark_tags` (filtrado por RLS al dueño), no de la tabla
 * global `tags`, para no mostrar etiquetas de otros usuarios.
 */
export async function listTagsWithCounts(): Promise<TagWithCount[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("bookmark_tags")
    .select("tag_id, tags(id, name)");
  if (error) throw error;

  const rows = (data ?? []) as unknown as {
    tags: Pick<Tag, "id" | "name"> | null;
  }[];

  const byId = new Map<string, TagWithCount>();
  for (const row of rows) {
    if (!row.tags) continue;
    const current = byId.get(row.tags.id);
    if (current) current.count += 1;
    else
      byId.set(row.tags.id, { id: row.tags.id, name: row.tags.name, count: 1 });
  }

  return [...byId.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"),
  );
}
