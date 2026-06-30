/**
 * Parser del formato estándar de marcadores del navegador (Netscape Bookmark
 * File, el `.html` que exportan Chrome/Firefox/Safari). Puro, sin red ni DB.
 *
 * Extrae los `<A HREF="...">Título</A>`, normaliza las URLs (reutilizando
 * `normalizeUrl`), descarta inválidas y deduplica. Ignora la jerarquía de
 * carpetas: en ATENEA la organización es por categorías/etiquetas.
 */

import { normalizeUrl } from "./url";

export type ImportedBookmark = { url: string; title: string | null };

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  "#39": "'",
};

/** Decodifica las entidades HTML más comunes (con y sin punto y coma raro). */
function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1] === "x" || entity[1] === "X"
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

/** Elimina cualquier etiqueta HTML anidada del título. */
function stripTags(text: string): string {
  return text.replace(/<[^>]*>/g, "");
}

export function parseNetscapeBookmarks(html: string): ImportedBookmark[] {
  const out: ImportedBookmark[] = [];
  const seen = new Set<string>();

  // <a ... href="URL" ...>Título</a> (insensible a mayúsculas, multilínea).
  const anchor = /<a\s+[^>]*?href\s*=\s*"([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null = anchor.exec(html);
  while (match !== null) {
    const href = decodeEntities(match[1]).trim();
    const normalized = normalizeUrl(href);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      const title = stripTags(decodeEntities(match[2])).trim();
      out.push({ url: normalized, title: title || null });
    }
    match = anchor.exec(html);
  }

  return out;
}
