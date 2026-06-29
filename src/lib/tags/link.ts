import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { normalizeTagName } from "./helpers";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Asocia (creándolas si hace falta) un conjunto de etiquetas a un bookmark.
 * Reemplaza el conjunto actual de etiquetas del bookmark por `names`.
 * No lanza: las etiquetas son secundarias al guardado del bookmark.
 */
export async function setBookmarkTags(
  supabase: SupabaseServerClient,
  bookmarkId: string,
  rawNames: string[],
): Promise<void> {
  const names = [...new Set(rawNames.map(normalizeTagName).filter(Boolean))];

  // Limpia las asociaciones previas (re-sincroniza).
  await supabase.from("bookmark_tags").delete().eq("bookmark_id", bookmarkId);
  if (names.length === 0) return;

  // Resuelve qué etiquetas ya existen y crea las que falten.
  const { data: existing } = await supabase
    .from("tags")
    .select("id, name")
    .in("name", names);

  const haveByName = new Map((existing ?? []).map((t) => [t.name, t.id]));
  const missing = names.filter((n) => !haveByName.has(n));

  if (missing.length > 0) {
    const { data: inserted } = await supabase
      .from("tags")
      .insert(missing.map((name) => ({ name })))
      .select("id, name");
    for (const t of inserted ?? []) haveByName.set(t.name, t.id);
  }

  const rows = names
    .map((name) => haveByName.get(name))
    .filter((id): id is string => Boolean(id))
    .map((tag_id) => ({ bookmark_id: bookmarkId, tag_id }));

  if (rows.length > 0) {
    await supabase.from("bookmark_tags").insert(rows);
  }
}
