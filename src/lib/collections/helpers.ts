/**
 * Utilidades puras de colecciones (sin red ni DB). Reutiliza `slugify` de
 * categorías para mantener una sola convención de slugs en el proyecto.
 */

import { slugify } from "@/lib/categories/helpers";

export { slugify };

export const MAX_COLLECTION_NAME = 40;

/** Valida el nombre de una colección. Devuelve el error o `null` si es válido. */
export function validateCollectionName(rawName: string): string | null {
  const name = rawName.trim();
  if (name.length === 0) return "El nombre es obligatorio.";
  if (name.length > MAX_COLLECTION_NAME) return "Máximo 40 caracteres.";
  if (slugify(name).length === 0) {
    return "El nombre debe contener letras o números.";
  }
  return null;
}
