import "server-only";

import { createClient } from "@/lib/supabase/server";

export type LibraryStats = {
  total: number;
  favorites: number;
  uncategorized: number;
  /** ISO de la última entrada guardada, o null si la biblioteca está vacía. */
  lastAddedAt: string | null;
  /** Altas en los últimos 30 días. */
  addedLast30Days: number;
};

const DAYS_30_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Cifras de la biblioteca para la pantalla de perfil.
 *
 * Se usan consultas `head: true` con `count: "exact"`: devuelven solo el número,
 * sin traerse las filas. Con miles de entradas, contar en el cliente obligaría a
 * descargar la biblioteca entera.
 */
export async function getLibraryStats(): Promise<LibraryStats> {
  const supabase = await createClient();
  const since = new Date(Date.now() - DAYS_30_MS).toISOString();

  const [total, favorites, uncategorized, recent, last] = await Promise.all([
    supabase.from("bookmarks").select("*", { count: "exact", head: true }),
    supabase
      .from("bookmarks")
      .select("*", { count: "exact", head: true })
      .eq("is_favorite", true),
    supabase
      .from("bookmarks")
      .select("*", { count: "exact", head: true })
      .is("category_id", null),
    supabase
      .from("bookmarks")
      .select("*", { count: "exact", head: true })
      .gte("created_at", since),
    supabase
      .from("bookmarks")
      .select("created_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    total: total.count ?? 0,
    favorites: favorites.count ?? 0,
    uncategorized: uncategorized.count ?? 0,
    addedLast30Days: recent.count ?? 0,
    lastAddedAt: last.data?.created_at ?? null,
  };
}
