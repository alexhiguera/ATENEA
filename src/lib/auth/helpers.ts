/**
 * Validación pura de credenciales (sin red ni Supabase). Testeable.
 */

/** Coincide con `minimum_password_length` de supabase/config.toml. */
export const MIN_PASSWORD_LENGTH = 6;

export type AuthErrors = { email?: string; password?: string };

// Validación de email deliberadamente sencilla: algo@algo.algo. La verdad la
// tiene Supabase; esto solo evita envíos obviamente inválidos.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCredentials(input: {
  email: string;
  password: string;
}): AuthErrors {
  const errors: AuthErrors = {};
  if (!EMAIL_RE.test(input.email.trim())) {
    errors.email = "Introduce un email válido.";
  }
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  return errors;
}

export function hasErrors(errors: AuthErrors): boolean {
  return Object.keys(errors).length > 0;
}
