"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { randomSeed } from "./avatar";
import { normalizeUsername, validateUsername } from "./helpers";

export type ProfileResult =
  | { ok: true; username?: string | null; avatarSeed?: string }
  | { ok: false; error: string };

/**
 * Fija o cambia el nombre de usuario.
 *
 * La unicidad la impone el índice `profiles_username_key`; aquí solo se traduce
 * el error 23505 a un mensaje legible. Comprobar antes «¿está libre?» y luego
 * escribir sería una condición de carrera: dos personas podrían pasar la
 * comprobación a la vez.
 */
export async function updateUsername(
  formData: FormData,
): Promise<ProfileResult> {
  const raw = String(formData.get("username") ?? "");
  const error = validateUsername(raw);
  if (error) return { ok: false, error };

  const username = normalizeUsername(raw);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesión no válida." };

  const { error: dbError } = await supabase
    .from("profiles")
    .upsert({ id: user.id, username }, { onConflict: "id" });

  if (dbError?.code === "23505") {
    return { ok: false, error: "Ese nombre ya está en uso." };
  }
  if (dbError?.code === "23514") {
    return { ok: false, error: "Ese nombre no cumple el formato permitido." };
  }
  if (dbError) return { ok: false, error: "No se pudo guardar el nombre." };

  revalidatePath("/app/profile");
  return { ok: true, username };
}

/** Quita el nombre elegido: la interfaz vuelve a mostrar el email. */
export async function clearUsername(): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesión no válida." };

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, username: null }, { onConflict: "id" });

  if (error) return { ok: false, error: "No se pudo quitar el nombre." };

  revalidatePath("/app/profile");
  return { ok: true, username: null };
}

/**
 * Sortea un avatar nuevo.
 *
 * La semilla se genera en el servidor con `crypto.getRandomValues`: si viniera
 * del cliente, cualquiera podría fijar la de otra persona por la server action.
 */
export async function regenerateAvatar(): Promise<ProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Sesión no válida." };

  const avatarSeed = randomSeed();

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, avatar_seed: avatarSeed }, { onConflict: "id" });

  if (error) return { ok: false, error: "No se pudo generar el avatar." };

  revalidatePath("/app/profile");
  revalidatePath("/app");
  return { ok: true, avatarSeed };
}
