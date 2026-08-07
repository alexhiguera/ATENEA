import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

/**
 * Perfil del usuario actual. Devuelve null si no hay sesión.
 *
 * El trigger `on_auth_user_created` crea la fila al registrarse, pero se
 * devuelve un perfil vacío por si acaso: una cuenta anterior a la migración
 * `20260807010000` no debe romper la pantalla de perfil.
 */
export async function getOwnProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    data ?? {
      id: user.id,
      username: null,
      // Semilla derivada del id: una cuenta sin fila de perfil ve siempre el
      // mismo avatar en vez de uno distinto en cada carga.
      avatar_seed: user.id.replace(/[^0-9a-f]/g, "").slice(0, 8) || "00000000",
      created_at: user.created_at,
      updated_at: user.created_at,
    }
  );
}
