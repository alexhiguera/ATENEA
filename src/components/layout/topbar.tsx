// Topbar de la biblioteca: buscador en vivo (Fase 4), filtros (solo móvil) y
// acceso a "nueva entrada".

import { AddBookmarkButton } from "@/components/layout/add-bookmark-button";
import { FiltersButton } from "@/components/library/filters-button";
import { LibrarySearch } from "@/components/library/library-search";

export function Topbar() {
  return (
    <div className="mb-[6px] flex items-center gap-[10px] md:gap-[14px]">
      <LibrarySearch />
      <FiltersButton />
      <AddBookmarkButton />
    </div>
  );
}
