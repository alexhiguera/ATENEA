"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify, validateCollectionName } from "./helpers";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Crea una colección (lista) para el usuario. */
export async function createCollection(
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "");
  const error = validateCollectionName(name);
  if (error) return { ok: false, error };

  const supabase = await createClient();
  const { error: dbError } = await supabase
    .from("collections")
    .insert({ name: name.trim(), slug: slugify(name) });

  if (dbError) {
    if (dbError.code === "23505") {
      return { ok: false, error: "Ya tienes una lista con ese nombre." };
    }
    return { ok: false, error: dbError.message };
  }

  revalidatePath("/app");
  return { ok: true };
}

/** Elimina una colección (las webs no se borran, solo dejan de pertenecer). */
export async function deleteCollection(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("collections").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/app");
  return { ok: true };
}

/** IDs de las colecciones a las que pertenece un bookmark (para el detalle). */
export async function getBookmarkCollections(
  bookmarkId: string,
): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("collection_bookmarks")
    .select("collection_id")
    .eq("bookmark_id", bookmarkId);
  if (error) return [];
  return (data ?? []).map((row) => row.collection_id);
}

/** Reemplaza el conjunto de colecciones a las que pertenece un bookmark. */
export async function setBookmarkCollections(
  bookmarkId: string,
  collectionIds: string[],
): Promise<ActionResult> {
  const supabase = await createClient();

  // Re-sincroniza: borra las asociaciones actuales (RLS limita a las propias).
  const { error: delError } = await supabase
    .from("collection_bookmarks")
    .delete()
    .eq("bookmark_id", bookmarkId);
  if (delError) return { ok: false, error: delError.message };

  const ids = [...new Set(collectionIds)];
  if (ids.length > 0) {
    const { error } = await supabase.from("collection_bookmarks").insert(
      ids.map((collection_id) => ({
        collection_id,
        bookmark_id: bookmarkId,
      })),
    );
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/app");
  return { ok: true };
}
