/**
 * Extracción de metadatos de una URL vía Microlink (Fase 2).
 *
 * `mapMicrolinkResponse` es una función pura (testeable sin red) que traduce la
 * respuesta de la API a nuestro tipo `BookmarkMeta`. `fetchMeta` hace la llamada
 * HTTP real y delega el mapeo. Microlink funciona sin clave; si existe
 * `MICROLINK_API_KEY` se envía para ampliar cuota (ver `.env.example`).
 *
 * Previsualizaciones (Fase 3): se prefiere la `og:image` del sitio porque es
 * gratis, instantánea y permanente. Solo cuando no existe se pide una captura
 * con `screenshot=true`, que en el plan gratuito cuesta ~2 s y está limitada a
 * 25/día. Esa captura caduca en ~18 h, así que quien la guarde debe copiarla
 * antes a Supabase Storage (ver `preview.ts`).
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
    // og:image primero: permanente y sin coste. La captura solo aparece si se
    // pidió expresamente con `screenshot=true` (segunda llamada de `fetchMeta`).
    screenshotUrl:
      cleanText(data.image?.url) ?? cleanText(data.screenshot?.url),
  };
}

/** Una llamada a Microlink. `screenshot` activa la captura (lenta, con cuota). */
async function callMicrolink(
  normalizedUrl: string,
  options: { screenshot?: boolean; signal?: AbortSignal },
): Promise<MicrolinkResponse> {
  const params = new URLSearchParams({ url: normalizedUrl });
  if (options.screenshot) params.set("screenshot", "true");

  const headers: HeadersInit = { accept: "application/json" };
  if (process.env.MICROLINK_API_KEY) {
    headers["x-api-key"] = process.env.MICROLINK_API_KEY;
  }

  let res: Response;
  try {
    res = await fetch(`${MICROLINK_ENDPOINT}/?${params}`, {
      headers,
      signal: options.signal,
    });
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
  return json;
}

/**
 * Llama a Microlink para una URL ya validada por quien invoca.
 * Lanza `FetchMetaError` si la URL no es válida o la API no resuelve el sitio.
 *
 * Hace una segunda llamada pidiendo captura solo si el sitio no tiene
 * `og:image`. Si esa segunda llamada falla (cuota agotada, timeout…) se
 * devuelven los metadatos de la primera: preferimos una card sin preview a un
 * alta fallida.
 */
export async function fetchMeta(
  inputUrl: string,
  options: { signal?: AbortSignal } = {},
): Promise<BookmarkMeta> {
  const normalized = normalizeUrl(inputUrl);
  if (!normalized) {
    throw new FetchMetaError("URL no válida.");
  }

  const meta = mapMicrolinkResponse(
    normalized,
    await callMicrolink(normalized, { signal: options.signal }),
  );
  if (meta.screenshotUrl) return meta;

  try {
    const shot = mapMicrolinkResponse(
      normalized,
      await callMicrolink(normalized, {
        screenshot: true,
        signal: options.signal,
      }),
    );
    return { ...meta, screenshotUrl: shot.screenshotUrl };
  } catch {
    return meta;
  }
}
