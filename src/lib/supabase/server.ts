import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./types";

/**
 * Cliente de Supabase para Server Components, Route Handlers y Server Actions.
 * Gestiona las cookies de sesión a través de la API de Next.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // El método `setAll` falla cuando se llama desde un Server
            // Component. Es seguro ignorarlo si hay middleware refrescando
            // la sesión del usuario.
          }
        },
      },
    },
  );
}
