// Topbar del layout base: buscador + botón "Añadir web".
// La búsqueda en vivo llega en la Fase 4; el botón abre el modal de añadir
// (Fase 2) mediante el componente cliente AddBookmarkButton.

import { AddBookmarkButton } from "@/components/layout/add-bookmark-button";
import type { Category } from "@/lib/supabase/types";

type Props = {
  categories: Pick<Category, "id" | "name">[];
};

export function Topbar({ categories }: Props) {
  return (
    <div className="mb-[6px] flex items-center gap-[14px]">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 font-mono text-[13px] text-neon">
          ~/find $
        </span>
        <input
          type="text"
          placeholder="grep título · url · descripción · #tag"
          aria-label="Buscar"
          className="w-full rounded-[10px] border border-line bg-panel py-[13px] pl-[88px] pr-[16px] font-mono text-[14px] text-txt transition-colors placeholder:text-txt-mute focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none"
        />
      </div>
      <AddBookmarkButton categories={categories} />
    </div>
  );
}
