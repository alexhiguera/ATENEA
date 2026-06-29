/**
 * Extracción de metadatos de una URL vía Microlink (Fase 2).
 *
 * `mapMicrolinkResponse` es una función pura (testeable sin red) que traduce la
 * respuesta de la API a nuestro tipo `BookmarkMeta`. `fetchMeta` hace la llamada
 * HTTP real y delega el mapeo. Microlink funciona sin clave; si existe
 * `MICROLINK_API_KEY` se envía para ampliar cuota (ver `.env.example`).
 */

import { displayHost, normalizeUrl } from "./url";

export type BookmarkMeta = {
  url: string;
  title: string;
  description: string | null;
  faviconUrl: string | null;
  screenshotUrl: string | null;
};

/** Forma (parcial) de la respuesta de https://api.microlink.io */
type MicrolinkResponse = {
  status?: string;
  data?: {
    title?: string | null;
    description?: string | null;
    url?: string | null;
    logo?: { url?: string | null } | null;
    image?: { url?: string | null } | null;
    screenshot?: { url?: string | null } | null;
  } | null;
};

const MICROLINK_ENDPOINT = "https://api.microlink.io";

export class FetchMetaError extends Error {}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Traduce la respuesta de Microlink a `BookmarkMeta`.
 * Si falta el título, usa el host como respaldo (nunca dejamos título vacío).
 */
export function mapMicrolinkResponse(
  normalizedUrl: string,
  response: MicrolinkResponse,
): BookmarkMeta {
  const data = response.data ?? {};

  return {
    url: cleanText(data.url) ?? normalizedUrl,
    title: cleanText(data.title) ?? displayHost(normalizedUrl),
    description: cleanText(data.description),
    faviconUrl: cleanText(data.logo?.url),
    // En el plan gratuito no hay screenshot real; usamos la og:image como preview.
    screenshotUrl:
      cleanText(data.screenshot?.url) ?? cleanText(data.image?.url),
  };
}

/**
 * Llama a Microlink para una URL ya validada por quien invoca.
 * Lanza `FetchMetaError` si la URL no es válida o la API no resuelve el sitio.
 */
export async function fetchMeta(
  inputUrl: string,
  options: { signal?: AbortSignal } = {},
): Promise<BookmarkMeta> {
  const normalized = normalizeUrl(inputUrl);
  if (!normalized) {
    throw new FetchMetaError("URL no válida.");
  }

  const endpoint = `${MICROLINK_ENDPOINT}/?url=${encodeURIComponent(normalized)}`;
  const headers: HeadersInit = { accept: "application/json" };
  if (process.env.MICROLINK_API_KEY) {
    headers["x-api-key"] = process.env.MICROLINK_API_KEY;
  }

  let res: Response;
  try {
    res = await fetch(endpoint, { headers, signal: options.signal });
  } catch {
    throw new FetchMetaError(
      "No se pudo contactar con el servicio de metadatos.",
    );
  }

  if (!res.ok) {
    throw new FetchMetaError(
      "No se pudieron extraer los metadatos de esa web.",
    );
  }

  const json = (await res.json()) as MicrolinkResponse;
  if (json.status !== "success") {
    throw new FetchMetaError(
      "No se pudieron extraer los metadatos de esa web.",
    );
  }

  return mapMicrolinkResponse(normalized, json);
}
