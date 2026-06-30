import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Next.js 16: el antiguo `middleware.ts` se renombró a `proxy.ts`.
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Solo las rutas de la biblioteca: refresco de sesión + protección de acceso.
  matcher: ["/app", "/app/:path*"],
};
