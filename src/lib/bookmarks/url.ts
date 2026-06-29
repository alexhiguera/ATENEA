/**
 * Utilidades puras de URLs para bookmarks (sin red ni DB).
 * Normalización (limpiar tracking, unificar formato) y validación.
 * Aisladas para poder testearlas con facilidad.
 */

/**
 * Parámetros de seguimiento que no aportan al contenido y ensucian la URL.
 * Cualquier parámetro que empiece por `utm_` se elimina también (más abajo).
 */
const TRACKING_PARAMS = new Set([
  "gclid",
  "fbclid",
  "msclkid",
  "yclid",
  "igshid",
  "mc_eid",
  "mc_cid",
  "ref",
  "ref_src",
  "ref_url",
  "_hsenc",
  "_hsmi",
  "vero_id",
  "spm",
]);

function isTrackingParam(key: string): boolean {
  return key.toLowerCase().startsWith("utm_") || TRACKING_PARAMS.has(key);
}

/**
 * Normaliza una URL pegada por el usuario para guardarla de forma consistente:
 * - Añade `https://` si falta el esquema.
 * - Solo admite http/https.
 * - Host en minúsculas, sin puerto por defecto.
 * - Elimina parámetros de tracking (`utm_*`, `fbclid`, `gclid`…).
 * - Quita la barra final (salvo en la raíz) y el hash/búsqueda vacíos.
 *
 * Devuelve `null` si la entrada no es una URL http(s) válida.
 */
export function normalizeUrl(input: string): string | null {
  const raw = input.trim();
  if (raw.length === 0) return null;

  // Añade esquema si el usuario pegó "ejemplo.com/ruta".
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
    ? raw
    : `https://${raw}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  // Debe tener un host con al menos un punto (descarta "https://localhost"? no:
  // permitimos cualquier host con punto; rechazamos hosts sin punto como typos).
  if (!url.hostname.includes(".")) return null;

  url.hostname = url.hostname.toLowerCase();

  // Limpia parámetros de seguimiento.
  for (const key of [...url.searchParams.keys()]) {
    if (isTrackingParam(key)) url.searchParams.delete(key);
  }

  // Reconstruye sin búsqueda/hash vacíos y sin barra final (salvo raíz).
  let pathname = url.pathname;
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }

  const search = url.searchParams.toString();
  const host = url.port ? `${url.hostname}:${url.port}` : url.hostname;

  return `${url.protocol}//${host}${pathname}${search ? `?${search}` : ""}${
    url.hash
  }`;
}

/** Indica si la entrada es una URL http(s) válida (tras normalizar). */
export function isValidUrl(input: string): boolean {
  return normalizeUrl(input) !== null;
}

/** Hostname legible (sin `www.`) para mostrar en previews y tarjetas. */
export function displayHost(input: string): string {
  const normalized = normalizeUrl(input);
  if (!normalized) return input;
  try {
    return new URL(normalized).hostname.replace(/^www\./, "");
  } catch {
    return input;
  }
}
