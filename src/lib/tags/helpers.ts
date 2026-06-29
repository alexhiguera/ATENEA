/**
 * Utilidades puras de etiquetas (sin red ni DB). Testeable.
 */

export const MAX_TAGS_PER_BOOKMARK = 10;

/**
 * Normaliza el nombre de una etiqueta: sin `#`, minúsculas, sin acentos,
 * espacios/símbolos a guiones, sin guiones repetidos ni en los extremos.
 * Devuelve "" si no queda nada utilizable.
 */
export function normalizeTagName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/^#+/, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

/**
 * Parsea una lista de etiquetas separadas por coma: normaliza, deduplica,
 * descarta vacías y limita la cantidad.
 */
export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  for (const part of input.split(",")) {
    const name = normalizeTagName(part);
    if (name) seen.add(name);
    if (seen.size >= MAX_TAGS_PER_BOOKMARK) break;
  }
  return [...seen];
}
