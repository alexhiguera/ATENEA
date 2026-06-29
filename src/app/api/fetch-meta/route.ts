// POST /api/fetch-meta — extrae metadatos de una URL vía Microlink (Fase 2).
// Recibe { url } en el cuerpo JSON y devuelve { ok, meta } o { ok:false, error }.
// La llamada se hace en el servidor para evitar CORS y poder usar la API key.

import { NextResponse } from "next/server";
import { FetchMetaError, fetchMeta } from "@/lib/bookmarks/fetch-meta";
import { normalizeUrl } from "@/lib/bookmarks/url";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cuerpo de la petición no válido." },
      { status: 400 },
    );
  }

  const url = (body as { url?: unknown })?.url;
  if (typeof url !== "string" || normalizeUrl(url) === null) {
    return NextResponse.json(
      { ok: false, error: "Introduce una URL válida." },
      { status: 400 },
    );
  }

  try {
    const meta = await fetchMeta(url);
    return NextResponse.json({ ok: true, meta });
  } catch (error) {
    const message =
      error instanceof FetchMetaError
        ? error.message
        : "Error inesperado al extraer los metadatos.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
