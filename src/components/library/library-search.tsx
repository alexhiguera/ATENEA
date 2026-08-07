"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buildAppQuery } from "@/lib/filters";

const DEBOUNCE_MS = 250;

/**
 * Buscador en vivo: actualiza `?q=` con debounce preservando los demás filtros.
 * El filtrado real (full-text) ocurre en el servidor al cambiar la URL.
 */
export function LibrarySearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [value, setValue] = useState(urlQuery);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mantiene el input sincronizado si la URL cambia desde fuera (p. ej. limpiar).
  useEffect(() => {
    setValue(urlQuery);
  }, [urlQuery]);

  const onChange = (next: string) => {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const query = buildAppQuery(searchParams.entries(), {
        q: next.trim() || null,
      });
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, DEBOUNCE_MS);
  };

  return (
    <div className="relative flex-1">
      {/* El prompt `~/find $` come 88px de ancho: en móvil no compensa. */}
      <span className="pointer-events-none absolute left-[14px] top-1/2 hidden -translate-y-1/2 font-mono text-[13px] text-neon md:block">
        ~/find $
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="grep título · url · descripción · #tag"
        aria-label="Buscar"
        className="w-full rounded-[10px] border border-line bg-panel py-[13px] pl-[14px] pr-[16px] font-mono text-[16px] text-txt transition-colors placeholder:text-txt-mute focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none md:pl-[88px] md:pr-[58px] md:text-[14px]"
      />
      <kbd className="pointer-events-none absolute right-[12px] top-1/2 hidden -translate-y-1/2 rounded-[5px] border border-line bg-bg-2 px-[7px] py-[3px] font-mono text-[10.5px] text-txt-mute sm:block">
        ⌘K
      </kbd>
    </div>
  );
}
