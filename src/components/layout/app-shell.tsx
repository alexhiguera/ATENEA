"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** Sidebar (server component). Se renderiza una sola vez. */
  sidebar: React.ReactNode;
  /** Contenido de la pantalla. */
  children: React.ReactNode;
};

/**
 * Permite abrir la hoja de filtros desde el contenido, no solo desde el
 * armazón: los filtros son contextuales de la biblioteca, así que su disparador
 * vive ahí y no en la tab bar (donde solo van destinos globales).
 */
const FiltersSheetContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

/** Estado de la hoja de filtros. Devuelve null fuera del `AppShell`. */
export function useFiltersSheet() {
  return useContext(FiltersSheetContext);
}

/**
 * Armazón de navegación de la app.
 *
 * Una sola instancia de la sidebar sirve a las dos presentaciones — en
 * escritorio es una columna fija; en móvil, una hoja inferior de filtros —
 * cambiando solo clases por breakpoint. Renderizarla dos veces duplicaría el
 * DOM (ids y formularios repetidos), así que la reposicionamos con CSS.
 *
 * En móvil la navegación principal pasa a una tab bar inferior al alcance del
 * pulgar (patrón de apps nativas), con la acción de añadir destacada en el
 * centro. La identidad visual no cambia: mismos tokens de `globals.css`.
 */
export function AppShell({ sidebar, children }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Cerrar el drawer al navegar: en móvil el destino queda detrás del panel.
  // Se compara el valor serializado durante el render (patrón recomendado de
  // React para reaccionar a un cambio de props) en vez de usar un efecto: la
  // identidad de `searchParams` puede cambiar en cada render y cerraría el
  // drawer justo al abrirlo.
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [lastRouteKey, setLastRouteKey] = useState(routeKey);
  if (routeKey !== lastRouteKey) {
    setLastRouteKey(routeKey);
    setOpen(false);
  }

  // Escape cierra; bloqueo de scroll del fondo mientras el drawer está abierto.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isFavorites = searchParams.get("fav") === "1";
  const isLibrary = pathname === "/app" && !isFavorites;
  const isProfile = pathname.startsWith("/app/profile");
  const isSettings = pathname.startsWith("/app/ajustes");

  return (
    <FiltersSheetContext.Provider value={{ open, setOpen }}>
      <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
        {/* Fondo oscurecido: solo existe en móvil, con la hoja abierta. */}
        {open && (
          <button
            type="button"
            aria-label="Cerrar filtros"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-[rgba(5,8,13,.72)] backdrop-blur-sm md:hidden"
          />
        )}

        <aside
          className={cn(
            "flex flex-col overflow-y-auto border-line bg-gradient-to-b from-bg-2 to-bg px-4",
            // Móvil: hoja inferior que se detiene por encima de la tab bar, para
            // que la navegación siga visible y la pestaña activa tenga sentido.
            "fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] top-auto z-40 max-h-[68dvh] rounded-t-[18px] border-t py-4",
            "transition-[transform,visibility] duration-200 ease-out motion-reduce:transition-none",
            // `invisible` la saca del orden de tabulación sin necesitar `inert`,
            // que en escritorio dejaría la sidebar entera inerte.
            open ? "visible translate-y-0" : "invisible translate-y-full",
            // Escritorio: columna estática del grid, siempre visible y navegable.
            "md:visible md:sticky md:inset-x-auto md:bottom-auto md:top-0 md:z-auto md:h-screen md:max-h-none md:translate-y-0 md:rounded-none md:border-r md:border-t-0 md:py-[22px]",
          )}
        >
          {/* Asa de arrastre: señal visual de «esto se cierra deslizando». */}
          <span
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-line md:hidden"
          />
          {sidebar}
        </aside>

        {children}

        {/* Tab bar inferior (solo móvil). `pb` respeta el área segura de iOS. */}
        <nav
          aria-label="Navegación principal"
          // z-50: por encima de la hoja de filtros, que se detiene justo aquí.
          className="fixed inset-x-0 bottom-0 z-50 flex items-stretch border-t border-line bg-[rgba(11,16,25,.92)] backdrop-blur-[12px] pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <TabLink href="/app" active={isLibrary} label="Biblioteca">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </TabLink>

          <TabLink href="/app?fav=1" active={isFavorites} label="Favoritos">
            <path d="M12 17.3l-6.2 3.3 1.2-6.9L2 8.8l7-1L12 1.5l3 6.3 7 1-5 4.9 1.2 6.9z" />
          </TabLink>

          <div className="flex flex-1 items-center justify-center">
            <Link
              href="/app/nuevo"
              aria-label="Añadir web"
              className="-mt-5 grid h-14 w-14 place-items-center rounded-full bg-neon text-bg shadow-neon-glow transition-transform active:scale-95 motion-reduce:transition-none"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </Link>
          </div>

          <TabLink href="/app/profile" active={isProfile} label="Perfil">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </TabLink>

          {/* La tab bar solo lleva destinos globales. Los filtros son
            contextuales de la biblioteca y se abren desde ella. */}
          <TabLink href="/app/ajustes" active={isSettings} label="Ajustes">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </TabLink>
        </nav>
      </div>
    </FiltersSheetContext.Provider>
  );
}

/** Altura de 56px + área segura: cumple el mínimo táctil de 44px. */
const TAB_CLASSES =
  "flex flex-1 flex-col items-center justify-center gap-1 px-1 py-2 min-h-[56px] font-mono text-[10px] tracking-[.06em] transition-colors motion-reduce:transition-none";

function TabIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function TabLink({
  href,
  active,
  label,
  children,
}: {
  href: string;
  active: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(TAB_CLASSES, active ? "text-neon" : "text-txt-mute")}
    >
      <TabIcon>{children}</TabIcon>
      {label}
    </Link>
  );
}
