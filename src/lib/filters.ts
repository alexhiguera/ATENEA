/**
 * Construcción pura de query strings para los filtros de /app.
 * Permite combinar filtros (categoría + etiqueta + texto) preservando los
 * que no cambian. Testeable sin DOM.
 */

type Changes = Record<string, string | null>;

/**
 * Mezcla los parámetros actuales con los cambios y devuelve el query string
 * resultante (ordenado, sin `?`). Un valor `null`/"" elimina la clave; `cat=all`
 * también se elimina (es el estado por defecto "todas").
 */
export function buildAppQuery(
  current: Iterable<[string, string]>,
  changes: Changes = {},
): string {
  const params = new URLSearchParams();
  for (const [key, value] of current) params.set(key, value);

  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === "" || (key === "cat" && value === "all")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  params.sort();
  return params.toString();
}
