import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Bookmark, Category } from "@/lib/supabase/types";

/** Bookmark con su categoría resuelta (join), o `null` si no tiene. */
export type BookmarkWithCategory = Bookmark & {
  category: Pick<Category, "id" | "name" | "slug" | "color"> | null;
};

/**
 * Lista los bookmarks (más recientes primero) con su categoría.
 * Si se pasa `categoryId`, filtra por esa categoría.
 * Pensado para Server Components.
 */
export async function listBookmarks(
  categoryId?: string,
): Promise<BookmarkWithCategory[]> {
  const supabase = await createClient();

  let query = supabase
    .from("bookmarks")
    .select("*, category:categories(id, name, slug, color)")
    .order("created_at", { ascending: false });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as unknown as BookmarkWithCategory[];
}
