/**
 * Formateo puro para mostrar bookmarks (sin red ni DB). Testeable.
 */

import { displayHost } from "./url";

function ago(n: number, singular: string, plural: string): string {
  return `hace ${n} ${n === 1 ? singular : plural}`;
}

/**
 * Tiempo relativo en español a partir de una fecha ISO.
 * Ej.: "hace un momento", "hace 5 min", "hace 2 h", "hace 3 días".
 * `now` es inyectable para poder testearlo de forma determinista.
 */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const sec = Math.max(0, Math.floor((now - then) / 1000));
  if (sec < 60) return "hace un momento";

  const min = Math.floor(sec / 60);
  if (min < 60) return ago(min, "min", "min");

  const hours = Math.floor(min / 60);
  if (hours < 24) return ago(hours, "hora", "horas");

  const days = Math.floor(hours / 24);
  if (days < 7) return ago(days, "día", "días");

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return ago(weeks, "semana", "semanas");

  const months = Math.floor(days / 30);
  if (months < 12) return ago(months, "mes", "meses");

  return ago(Math.floor(days / 365), "año", "años");
}

/**
 * Inicial para el favicon de respaldo (cuando no hay imagen): primera letra o
 * dígito del título o, en su defecto, del host. Mayúscula.
 */
export function faviconInitial(title: string | null, url: string): string {
  const source = title?.trim() || displayHost(url);
  const match = source.match(/[a-z0-9]/i);
  return match ? match[0].toUpperCase() : "?";
}
