"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { buildAppQuery } from "@/lib/filters";
import { cn } from "@/lib/utils";

/**
 * Accesos rápidos del sidebar (Fase 5): "Recientes" (vista por defecto,
 * orden cronológico) y "Favoritos" (filtro `?fav=1`). Conservan los demás
 * filtros activos (categoría, etiqueta, búsqueda).
 */
export function LibraryViews({ activeFav }: { activeFav: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hrefFor = (fav: boolean) => {
    const query = buildAppQuery(searchParams.entries(), {
      fav: fav ? "1" : null,
    });
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    <ul className="flex flex-col gap-px">
      <ViewItem href={hrefFor(false)} active={!activeFav} accent="var(--cyan)">
        Recientes
      </ViewItem>
      <ViewItem href={hrefFor(true)} active={activeFav} accent="var(--amber)">
        Favoritos
      </ViewItem>
    </ul>
  );
}

function ViewItem({
  href,
  active,
  accent,
  children,
}: {
  href: string;
  active: boolean;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        className={cn(
          "flex items-center gap-[10px] rounded-lg border px-[10px] py-[9px] text-[13.5px] transition-colors",
          active
            ? "border-line bg-gradient-to-r from-[rgba(159,239,0,.10)] to-transparent text-txt-bright shadow-[inset_2px_0_0_var(--neon)]"
            : "border-transparent text-txt-dim hover:bg-panel hover:text-txt",
        )}
      >
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: accent }}
        />
        {children}
      </Link>
    </li>
  );
}
