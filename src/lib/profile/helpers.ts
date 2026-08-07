/**
 * Reglas del nombre de usuario.
 *
 * Deben coincidir con la restricción `profiles_username_format` de la migración
 * `20260807010000_profiles`. Se validan aquí para dar un mensaje útil antes de
 * ir al servidor, pero **la base de datos es la que manda**: la unicidad no se
 * puede garantizar desde el cliente.
 */

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 24;

/** Empieza por letra; luego minúsculas, dígitos, guion o guion bajo. */
const USERNAME_PATTERN = /^[a-z][a-z0-9_-]{2,23}$/;

/**
 * Nombres que no puede tomar nadie: rutas de la app y términos que darían a
 * entender autoridad oficial en el sistema colaborativo futuro.
 */
const RESERVED = new Set([
  "admin",
  "administrador",
  "ajustes",
  "api",
  "atenea",
  "app",
  "login",
  "logout",
  "nuevo",
  "perfil",
  "profile",
  "root",
  "signup",
  "soporte",
  "support",
  "system",
]);

/**
 * Normaliza lo que escribe el usuario: sin espacios sobrantes y en minúsculas.
 * La unicidad es insensible a mayúsculas, así que guardamos siempre la forma
 * canónica para que lo mostrado coincida con lo comparado.
 */
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

/** Devuelve el error de validación, o null si el nombre es válido. */
export function validateUsername(value: string): string | null {
  const name = normalizeUsername(value);

  if (name.length === 0) return "Escribe un nombre de usuario.";
  if (name.length < USERNAME_MIN) {
    return `Mínimo ${USERNAME_MIN} caracteres.`;
  }
  if (name.length > USERNAME_MAX) {
    return `Máximo ${USERNAME_MAX} caracteres.`;
  }
  if (!/^[a-z]/.test(name)) return "Debe empezar por una letra.";
  if (!USERNAME_PATTERN.test(name)) {
    return "Solo letras, números, guion y guion bajo.";
  }
  if (RESERVED.has(name)) return "Ese nombre está reservado.";

  return null;
}

/**
 * Cómo se llama a esta persona en la interfaz: el nombre si lo ha elegido y,
 * si no, el email. El email nunca se sustituye en la base de datos — solo deja
 * de ser lo que se muestra en primer plano.
 */
export function displayName(
  username: string | null,
  email: string | null,
): string {
  return username ?? email ?? "cuenta";
}
