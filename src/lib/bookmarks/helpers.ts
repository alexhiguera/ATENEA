/**
 * Validación pura de la entrada de un bookmark (sin red ni DB).
 * Aislada para testearla con facilidad. La normalización de URL vive en `url.ts`.
 */

import { isValidUrl } from "./url";

export type BookmarkInput = {
  url: string;
  title?: string | null;
};

export type BookmarkInputError = {
  url?: string;
  title?: string;
};

export function validateBookmarkInput(
  input: BookmarkInput,
): BookmarkInputError {
  const errors: BookmarkInputError = {};

  const url = input.url?.trim() ?? "";
  if (url.length === 0) {
    errors.url = "La URL es obligatoria.";
  } else if (!isValidUrl(url)) {
    errors.url = "Introduce una URL válida.";
  }

  const title = input.title?.trim() ?? "";
  if (title.length > 200) {
    errors.title = "El título es demasiado largo.";
  }

  return errors;
}

export function hasErrors(errors: BookmarkInputError): boolean {
  return Object.keys(errors).length > 0;
}
