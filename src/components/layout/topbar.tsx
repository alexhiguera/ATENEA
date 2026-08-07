// Topbar del layout: buscador en vivo (Fase 4) + acceso a "nueva entrada".

import { AddBookmarkButton } from "@/components/layout/add-bookmark-button";
import { LibrarySearch } from "@/components/library/library-search";

export function Topbar() {
  return (
    <div className="mb-[6px] flex items-center gap-[14px]">
      <LibrarySearch />
      <AddBookmarkButton />
    </div>
  );
}
