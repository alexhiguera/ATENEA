// Topbar del layout: buscador en vivo (Fase 4) + botón "Añadir web" (Fase 2).

import { AddBookmarkButton } from "@/components/layout/add-bookmark-button";
import { LibrarySearch } from "@/components/library/library-search";
import type { Category } from "@/lib/supabase/types";

type Props = {
  categories: Pick<Category, "id" | "name">[];
};

export function Topbar({ categories }: Props) {
  return (
    <div className="mb-[6px] flex items-center gap-[14px]">
      <LibrarySearch />
      <AddBookmarkButton categories={categories} />
    </div>
  );
}
