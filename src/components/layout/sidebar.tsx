// Sidebar (Server Component): lee categorías y etiquetas reales desde Supabase.
// La interactividad (crear/editar/eliminar, filtros) vive en componentes cliente
// (CategoryNav, TagChip).

import { TagChip } from "@/components/library/tag-chip";
import {
  countAllBookmarks,
  listCategoriesWithCounts,
} from "@/lib/categories/queries";
import { listTagsWithCounts } from "@/lib/tags/queries";
import { CategoryNav } from "./category-nav";
import { LibraryViews } from "./library-views";

export async function Sidebar({
  activeCat = "all",
  activeFav = false,
}: {
  activeCat?: string;
  activeFav?: boolean;
}) {
  const [categories, totalCount, tags] = await Promise.all([
    listCategoriesWithCounts(),
    countAllBookmarks(),
    listTagsWithCounts(),
  ]);

  return (
    <aside className="sticky top-0 flex h-screen flex-col overflow-y-auto border-r border-line bg-gradient-to-b from-bg-2 to-bg px-4 py-[22px]">
      {/* Marca */}
      <div className="flex items-center gap-[11px] px-[6px] pb-[22px]">
        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[9px] border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d] shadow-[0_0_0_1px_rgba(159,239,0,.15),0_0_20px_var(--neon-glow)]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-neon"
            aria-hidden="true"
          >
            <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
            <path
              d="M9 12l2 2 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <div className="font-mono text-[18px] font-bold tracking-[.04em] text-txt-bright">
            ATEN<span className="text-neon">E</span>A
          </div>
          <div className="mt-px text-[10px] uppercase tracking-[.22em] text-txt-mute">
            tu biblioteca
          </div>
        </div>
      </div>

      {/* Vistas rápidas */}
      <div className="mt-[6px]">
        <SideHead>Vistas</SideHead>
        <LibraryViews activeFav={activeFav} />
      </div>

      {/* Categorías */}
      <div className="mt-[6px]">
        <SideHead>Categorías</SideHead>
        <CategoryNav
          categories={categories}
          totalCount={totalCount}
          activeCat={activeCat}
        />
      </div>

      {/* Tags rápidos (reales — Fase 4) */}
      <div className="mt-[6px]">
        <SideHead>Tags rápidos</SideHead>
        <div className="flex flex-wrap gap-[6px] px-[6px] py-[2px]">
          {tags.length === 0 ? (
            <span className="px-1 font-mono text-[11px] text-txt-mute">
              {"// sin etiquetas aún"}
            </span>
          ) : (
            tags.map((t) => (
              <TagChip key={t.id} name={t.name} count={t.count} />
            ))
          )}
        </div>
      </div>

      {/* Pie */}
      <div className="mt-auto border-t border-line px-2 pb-1 pt-4 font-mono text-[11px] leading-[1.7] text-txt-mute">
        <span className="text-neon">●</span> {totalCount} entradas
        <br />
        sync: <b className="text-neon">ok</b>
      </div>
    </aside>
  );
}

function SideHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-[18px] flex items-center gap-[7px] px-2 font-mono text-[10.5px] uppercase tracking-[.16em] text-txt-mute before:h-[5px] before:w-[5px] before:rounded-full before:bg-neon before:shadow-[0_0_6px_var(--neon)] before:content-['']">
      {children}
    </div>
  );
}
