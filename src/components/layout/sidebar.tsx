// Sidebar (Server Component): lee categorías y etiquetas reales desde Supabase.
// La interactividad (crear/editar/eliminar, filtros) vive en componentes cliente
// (CategoryNav, TagChip).

import Link from "next/link";
import { TagChip } from "@/components/library/tag-chip";
import { PixelAvatar } from "@/components/profile/pixel-avatar";
import { signOut } from "@/lib/auth/actions";
import {
  countAllBookmarks,
  listCategoriesWithCounts,
} from "@/lib/categories/queries";
import { listCollectionsWithCounts } from "@/lib/collections/queries";
import { displayName } from "@/lib/profile/helpers";
import { getOwnProfile } from "@/lib/profile/queries";
import { createClient } from "@/lib/supabase/server";
import { listTagsWithCounts } from "@/lib/tags/queries";
import { CategoryNav } from "./category-nav";
import { CollectionNav } from "./collection-nav";
import { LibraryViews } from "./library-views";
import { ThemeToggle } from "./theme-toggle";

export async function Sidebar({
  activeCat = "all",
  activeFav = false,
  activeCollection = null,
}: {
  activeCat?: string;
  activeFav?: boolean;
  activeCollection?: string | null;
}) {
  const supabase = await createClient();
  const [
    categories,
    totalCount,
    tags,
    collections,
    {
      data: { user },
    },
    profile,
  ] = await Promise.all([
    listCategoriesWithCounts(),
    countAllBookmarks(),
    listTagsWithCounts(),
    listCollectionsWithCounts(),
    supabase.auth.getUser(),
    getOwnProfile(),
  ]);
  // El nombre elegido manda sobre el email, igual que en Perfil.
  const label = displayName(profile?.username ?? null, user?.email ?? null);

  return (
    // El contenedor (columna fija en escritorio, drawer en móvil) lo pone
    // `AppShell`; aquí solo va el contenido.
    <>
      {/* Marca — en móvil la hoja es solo de filtros, la marca sobra. */}
      <div className="hidden items-center gap-[11px] px-[6px] pb-[22px] md:flex">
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

      {/* Listas / colecciones (Fase 8) */}
      <div className="mt-[6px]">
        <SideHead>Listas</SideHead>
        <CollectionNav
          collections={collections}
          activeCollection={activeCollection}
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

      {/* Pie: cuenta — en móvil todo esto vive en la pestaña Perfil. */}
      <div className="mt-auto hidden border-t border-line pt-3 md:block">
        <Link
          href="/app/profile"
          className="flex items-center gap-[10px] rounded-lg px-2 py-2 transition-colors hover:bg-panel"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-line">
            <PixelAvatar seed={profile?.avatar_seed ?? null} size={32} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-mono text-[12px] text-txt">
              {label}
            </span>
            <span className="block font-mono text-[10.5px] text-txt-mute">
              {totalCount} entradas · ver perfil
            </span>
          </span>
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <form action={signOut} className="flex-1">
            <button
              type="submit"
              className="w-full rounded-lg px-2 py-[7px] text-left font-mono text-[11.5px] text-txt-mute transition-colors hover:bg-panel hover:text-rose"
            >
              cerrar sesión →
            </button>
          </form>
          <ThemeToggle />
        </div>
      </div>
    </>
  );
}

function SideHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-[18px] flex items-center gap-[7px] px-2 font-mono text-[10.5px] uppercase tracking-[.16em] text-txt-mute before:h-[5px] before:w-[5px] before:rounded-full before:bg-neon before:shadow-[0_0_6px_var(--neon)] before:content-['']">
      {children}
    </div>
  );
}
