/**
 * Persistencia de previsualizaciones (Fase 3).
 *
 * Las capturas de Microlink caducan en ~18 h, así que guardarlas tal cual en
 * `bookmarks.screenshot_url` haría que las cards volvieran al degradado al día
 * siguiente. Este módulo copia esas capturas al bucket `previews` de Supabase
 * Storage y devuelve una URL permanente.
 *
 * Las `og:image` NO pasan por aquí: las aloja el propio sitio y no caducan.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "previews";
const EPHEMERAL_HOST_SUFFIX = ".microlink.io";
const MAX_BYTES = 2 * 1024 * 1024; // igual que el límite del bucket

const MIME_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

/**
 * ¿Es una URL que caduca y hay que copiar? Solo las capturas de Microlink.
 * Se comprueba por host en vez de fiarse de un flag del cliente, que podría
 * venir manipulado desde el formulario.
 */
export function isEphemeralPreview(url: string | null): boolean {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return (
      hostname === "microlink.io" || hostname.endsWith(EPHEMERAL_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
}

/** Ruta dentro del bucket. La primera carpeta es el owner_id (lo exige la RLS). */
export function previewPath(
  ownerId: string,
  bookmarkId: string,
  extension: string,
): string {
  return `${ownerId}/${bookmarkId}.${extension}`;
}

/**
 * Descarga una preview efímera y la sube al bucket. Devuelve la URL pública
 * permanente, o `null` si algo falla — quien llama debe conservar entonces la
 * URL original: una preview que caduca sigue siendo mejor que ninguna.
 */
export async function persistPreview(
  supabase: SupabaseClient,
  ownerId: string,
  bookmarkId: string,
  sourceUrl: string,
): Promise<string | null> {
  let response: Response;
  try {
    response = await fetch(sourceUrl);
  } catch {
    return null;
  }
  if (!response.ok) return null;

  const contentType = (response.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim();
  const extension = MIME_EXTENSIONS[contentType];
  if (!extension) return null;

  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) return null;

  const path = previewPath(ownerId, bookmarkId, extension);
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType, upsert: true });
  if (error) return null;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl || null;
}

/**
 * Copia la preview a Storage si hace falta y devuelve la URL definitiva.
 * Es un no-op para `og:image` y para URLs vacías.
 */
export async function resolvePreviewUrl(
  supabase: SupabaseClient,
  ownerId: string,
  bookmarkId: string,
  previewUrl: string | null,
): Promise<string | null> {
  if (!previewUrl || !isEphemeralPreview(previewUrl)) return previewUrl;
  return (
    (await persistPreview(supabase, ownerId, bookmarkId, previewUrl)) ??
    previewUrl
  );
}
