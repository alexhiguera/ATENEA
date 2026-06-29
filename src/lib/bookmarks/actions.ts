"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseTags } from "@/lib/tags/helpers";
import { setBookmarkTags } from "@/lib/tags/link";
import { hasErrors, validateBookmarkInput } from "./helpers";
import { normalizeUrl } from "./url";

export type ActionResult =
  | { ok: true }
  | {
      ok: false;
      error: string;
      fields?: { url?: string; title?: string };
    };

/** Guarda un bookmark a partir del formulario del modal "Añadir web". */
export async function createBookmark(
  formData: FormData,
): Promise<ActionResult> {
  const url = String(formData.get("url") ?? "");
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const faviconUrl = String(formData.get("favicon_url") ?? "");
  const screenshotUrl = String(formData.get("screenshot_url") ?? "");
  const categoryId = String(formData.get("category_id") ?? "");

  const errors = validateBookmarkInput({ url, title });
  if (hasErrors(errors)) {
    return { ok: false, error: "Datos no válidos.", fields: errors };
  }

  const normalized = normalizeUrl(url);
  if (!normalized) {
    return {
      ok: false,
      error: "Introduce una URL válida.",
      fields: { url: "Introduce una URL válida." },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookmarks")
    .insert({
      url: normalized,
      title: title.trim() || null,
      description: description.trim() || null,
      favicon_url: faviconUrl.trim() || null,
      screenshot_url: screenshotUrl.trim() || null,
      category_id: categoryId || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo guardar." };
  }

  const tags = parseTags(String(formData.get("tags") ?? ""));
  if (tags.length > 0) {
    await setBookmarkTags(supabase, data.id, tags);
  }

  revalidatePath("/app");
  return { ok: true };
}

/** Elimina un bookmark por id. */
export async function deleteBookmark(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("bookmarks").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/app");
  return { ok: true };
}
