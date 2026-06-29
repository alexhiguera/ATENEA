/**
 * Utilidades puras de categorías (sin dependencias de red/DB).
 * Aisladas para poder testearlas con facilidad.
 */

/** Colores sugeridos por el sistema de diseño (DESIGN_SYSTEM.md). */
export const CATEGORY_COLORS = [
  "#9fef00", // neón
  "#2ee6d6", // cyan
  "#3b82f6", // blue
  "#a78bfa", // violet
  "#ffb13b", // amber
  "#ff5d6c", // rose
] as const;

export const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0];

/**
 * Genera un slug a partir de un nombre: minúsculas, sin acentos, espacios y
 * símbolos a guiones, sin guiones duplicados ni en los extremos.
 */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "") // quita diacríticos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Valida un color hexadecimal (#rgb o #rrggbb). */
export function isValidHexColor(color: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color);
}

export type CategoryInput = {
  name: string;
  color: string;
};

export type CategoryInputError = {
  name?: string;
  color?: string;
};

/** Valida la entrada de una categoría. Devuelve errores por campo (vacío = OK). */
export function validateCategoryInput(
  input: CategoryInput,
): CategoryInputError {
  const errors: CategoryInputError = {};

  const name = input.name?.trim() ?? "";
  if (name.length === 0) {
    errors.name = "El nombre es obligatorio.";
  } else if (name.length > 40) {
    errors.name = "Máximo 40 caracteres.";
  } else if (slugify(name).length === 0) {
    errors.name = "El nombre debe contener letras o números.";
  }

  if (!isValidHexColor(input.color)) {
    errors.color = "Color no válido.";
  }

  return errors;
}

export function hasErrors(errors: CategoryInputError): boolean {
  return Object.keys(errors).length > 0;
}
