"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseTags } from "@/lib/tags/helpers";
import { setBookmarkTags } from "@/lib/tags/link";
import { type BookmarkMeta, FetchMetaError, fetchMeta } from "./fetch-meta";
import { hasErrors, validateBookmarkInput } from "./helpers";
import { parseNetscapeBookmarks } from "./import";
import { resolvePreviewUrl } from "./preview";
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
    .select("id, owner_id")
    .single();

  if (error?.code === "23505") {
    return {
      ok: false,
      error: "Ya tienes guardada esta web.",
      fields: { url: "Esta web ya está en tu biblioteca." },
    };
  }
  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo guardar." };
  }

  // Las capturas de Microlink caducan en ~18 h: se copian a Storage antes de
  // que la card las necesite. Si la copia falla se queda la URL original.
  const persisted = await resolvePreviewUrl(
    supabase,
    data.owner_id,
    data.id,
    screenshotUrl.trim() || null,
  );
  if (persisted && persisted !== screenshotUrl.trim()) {
    await supabase
      .from("bookmarks")
      .update({ screenshot_url: persisted })
      .eq("id", data.id);
  }

  const tags = parseTags(String(formData.get("tags") ?? ""));
  if (tags.length > 0) {
    await setBookmarkTags(supabase, data.id, tags);
  }

  revalidatePath("/app");
  return { ok: true };
}

/**
 * Actualiza una entrada existente (Fase 5): título, descripción, categoría,
 * notas, preview y etiquetas. La URL no se edita (es la identidad del bookmark;
 * para refrescar la preview se usa `refetchMeta`).
 */
export async function updateBookmark(
  formData: FormData,
): Promise<ActionResult> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Falta el identificador." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const faviconUrl = String(formData.get("favicon_url") ?? "").trim();
  const screenshotUrl = String(formData.get("screenshot_url") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "");

  const supabase = await createClient();

  // `refetchMeta` puede traer una captura efímera de Microlink: se persiste
  // antes de guardarla para que no caduque (ver `preview.ts`).
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const previewUrl = user
    ? await resolvePreviewUrl(supabase, user.id, id, screenshotUrl || null)
    : screenshotUrl || null;

  const { error } = await supabase
    .from("bookmarks")
    .update({
      title: title || null,
      description: description || null,
      notes: notes || null,
      favicon_url: faviconUrl || null,
      screenshot_url: previewUrl,
      category_id: categoryId || null,
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await setBookmarkTags(
    supabase,
    id,
    parseTags(String(formData.get("tags") ?? "")),
  );

  revalidatePath("/app");
  return { ok: true };
}

/** Marca o desmarca un bookmark como favorito (Fase 5). */
export async function toggleFavorite(
  id: string,
  next: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bookmarks")
    .update({ is_favorite: next })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/app");
  return { ok: true };
}

export type RefetchResult =
  | { ok: true; meta: BookmarkMeta }
  | { ok: false; error: string };

/**
 * Vuelve a extraer los metadatos de la URL guardada de un bookmark (Fase 5).
 * No escribe en la BD: devuelve la metadata fresca para que el formulario de
 * edición la aplique y el usuario decida guardarla (evita pisar ediciones).
 */
export async function refetchMeta(id: string): Promise<RefetchResult> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookmarks")
    .select("url")
    .eq("id", id)
    .single();
  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se encontró la entrada." };
  }

  try {
    const meta = await fetchMeta(data.url);
    return { ok: true, meta };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof FetchMetaError
          ? e.message
          : "No se pudieron extraer los metadatos.",
    };
  }
}

export type ImportResult =
  | { ok: true; imported: number; skipped: number }
  | { ok: false; error: string };

/**
 * Importa marcadores desde un archivo HTML estándar del navegador (Fase 7).
 * Parsea, normaliza y deduplica; salta los que ya tienes (por `url`).
 */
export async function importBookmarks(
  formData: FormData,
): Promise<ImportResult> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Selecciona un archivo de marcadores (.html)." };
  }

  const parsed = parseNetscapeBookmarks(await file.text());
  if (parsed.length === 0) {
    return { ok: false, error: "No se encontraron marcadores en el archivo." };
  }

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("bookmarks")
    .select("url");
  if (readError) return { ok: false, error: readError.message };

  const have = new Set((existing ?? []).map((row) => row.url));
  const toInsert = parsed.filter((b) => !have.has(b.url));

  if (toInsert.length > 0) {
    const { error } = await supabase
      .from("bookmarks")
      .insert(toInsert.map((b) => ({ url: b.url, title: b.title })));
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/app");
  return {
    ok: true,
    imported: toInsert.length,
    skipped: parsed.length - toInsert.length,
  };
}

/** Elimina un bookmark por id. */
export async function deleteBookmark(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("bookmarks").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/app");
  return { ok: true };
}
