/**
 * Avatares generados: una rejilla de píxeles de colores derivada de una semilla.
 *
 * No se guardan imágenes en ningún sitio, solo la semilla (8 caracteres hex).
 * Eso mantiene el coste de la app en cero por mucho que crezca, que es lo que
 * necesita un proyecto gratuito y de código abierto.
 *
 * Hay DOS fuentes de aleatoriedad y no son intercambiables:
 *
 *   - `randomSeed()` usa `crypto.getRandomValues`, un generador
 *     criptográficamente seguro. Es lo que decide qué avatar te toca, y ahí
 *     interesa la máxima entropía real: `Math.random()` no la garantiza y en
 *     algunos motores llega a repetir secuencias entre pestañas.
 *
 *   - `mulberry32` es un PRNG determinista. Pinta la rejilla a partir de la
 *     semilla y tiene que dar SIEMPRE el mismo resultado, o tu avatar cambiaría
 *     en cada recarga. Aquí lo que importa es la reproducibilidad, no la
 *     entropía.
 */

/** Lado de la rejilla, en celdas. */
export const GRID = 8;
/** Solo se sortea media rejilla: la otra mitad es su espejo (ver `avatarCells`). */
const HALF = GRID / 2;

/**
 * Paleta de la app (los mismos acentos que usan las categorías por defecto).
 * Limitar los colores evita que el resultado parezca ruido de televisión y
 * mantiene los avatares reconocibles como parte de ATENEA.
 */
export const AVATAR_PALETTE = [
  "#9fef00", // neón
  "#2ee6d6", // cian
  "#a78bfa", // violeta
  "#3b82f6", // azul
  "#ffb13b", // ámbar
  "#ff5d6c", // rosa
] as const;

/** Proporción de celdas que quedan vacías; da forma en vez de un bloque macizo. */
const EMPTY_RATE = 0.38;

/**
 * PRNG determinista (mulberry32). Compacto y con buena distribución para este
 * uso: no es criptográfico y no debe usarse donde haga falta seguridad.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Semilla nueva, con aleatoriedad criptográfica. 8 caracteres hex = 32 bits =
 * unos 4.300 millones de avatares posibles.
 */
export function randomSeed(): string {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0].toString(16).padStart(8, "0");
}

/** Convierte una semilla hex en el entero que alimenta al PRNG. */
export function seedToInt(seed: string): number {
  const parsed = Number.parseInt(seed, 16);
  // Una semilla corrupta no debe romper la interfaz: se cae a un valor fijo.
  return Number.isFinite(parsed) ? parsed >>> 0 : 0;
}

/**
 * Colores de la rejilla, fila a fila. `null` = celda vacía (fondo).
 *
 * La rejilla es **simétrica respecto al eje vertical**: se sortean solo las
 * columnas de la izquierda y se reflejan. Un sorteo célula a célula sin simetría
 * produce manchas que el ojo no distingue entre sí; con espejo, cada avatar
 * tiene silueta propia y se reconoce de un vistazo, que es de lo que va un
 * avatar.
 */
export function avatarCells(seed: string): (string | null)[] {
  const random = mulberry32(seedToInt(seed));
  const cells: (string | null)[] = new Array(GRID * GRID).fill(null);

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < HALF; x++) {
      const filled = random() > EMPTY_RATE;
      const color = filled
        ? AVATAR_PALETTE[Math.floor(random() * AVATAR_PALETTE.length)]
        : null;

      cells[y * GRID + x] = color;
      // Espejo: la columna x se refleja en GRID - 1 - x.
      cells[y * GRID + (GRID - 1 - x)] = color;
    }
  }

  return cells;
}
