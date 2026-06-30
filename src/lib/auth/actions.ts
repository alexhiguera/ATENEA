"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { type AuthErrors, hasErrors, validateCredentials } from "./helpers";

export type AuthResult = {
  ok: false;
  error: string;
  fields?: AuthErrors;
};

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

/**
 * Registra un usuario con email + contraseña. Con las confirmaciones por email
 * desactivadas en local (`enable_confirmations = false`), la sesión queda
 * activa de inmediato. El trigger `on_auth_user_created` crea sus categorías.
 */
export async function signUp(formData: FormData): Promise<AuthResult> {
  const credentials = readCredentials(formData);
  const errors = validateCredentials(credentials);
  if (hasErrors(errors)) {
    return { ok: false, error: "Revisa los datos.", fields: errors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(credentials);
  if (error) return { ok: false, error: error.message };

  // Si las confirmaciones por email estuvieran activas, no habría sesión aún.
  if (!data.session) {
    return {
      ok: false,
      error: "Revisa tu correo para confirmar la cuenta antes de entrar.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/app");
}

/** Inicia sesión con email + contraseña. */
export async function signIn(formData: FormData): Promise<AuthResult> {
  const credentials = readCredentials(formData);
  const errors = validateCredentials(credentials);
  if (hasErrors(errors)) {
    return { ok: false, error: "Revisa los datos.", fields: errors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials);
  if (error) {
    return { ok: false, error: "Email o contraseña incorrectos." };
  }

  revalidatePath("/", "layout");
  redirect("/app");
}

/** Cierra la sesión y vuelve a la pantalla de acceso. */
export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
