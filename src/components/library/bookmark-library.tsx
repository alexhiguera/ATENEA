"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { deleteBookmark } from "@/lib/bookmarks/actions";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import {
  DEFAULT_SORT,
  isSortKey,
  type SortKey,
  sortBookmarks,
} from "@/lib/bookmarks/search";
import type { Category } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import { BookmarkCard } from "./bookmark-card";
import { BookmarkDetailDialog } from "./bookmark-detail-dialog";
import { BookmarkRow } from "./bookmark-row";

type View = "cards" | "list";
const VIEW_KEY = "atenea:view";
const SORT_KEY = "atenea:sort";

type Props = {
  bookmarks: BookmarkWithCategory[];
  categories: Pick<Category, "id" | "name">[];
  collections: { id: string; name: string }[];
  title: string;
  /** Nombre de la categoría activa, o null si no hay filtro. */
  activeName: string | null;
  activeTag: string | null;
  query: string | null;
  favorite: boolean;
  activeCollectionName: string | null;
};

export function BookmarkLibrary({
  bookmarks,
  categories,
  collections,
  title,
  activeName,
  activeTag,
  query,
  favorite,
  activeCollectionName,
}: Props) {
  const [view, setView] = useState<View>("cards");
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<BookmarkWithCategory | null>(null);
  const [, startTransition] = useTransition();

  // Recupera las preferencias (no en SSR para evitar mismatch de hidratación).
  useEffect(() => {
    const storedView = localStorage.getItem(VIEW_KEY);
    if (storedView === "cards" || storedView === "list") setView(storedView);
    const storedSort = localStorage.getItem(SORT_KEY);
    if (storedSort && isSortKey(storedSort)) setSort(storedSort);
  }, []);

  const changeView = (next: View) => {
    setView(next);
    localStorage.setItem(VIEW_KEY, next);
  };

  const changeSort = (next: SortKey) => {
    setSort(next);
    localStorage.setItem(SORT_KEY, next);
  };

  const onDelete = (id: string) => {
    if (!window.confirm("¿Eliminar esta web de tu biblioteca?")) return;
    setPendingId(id);
    startTransition(async () => {
      await deleteBookmark(id);
      setPendingId(null);
    });
  };

  const sorted = useMemo(
    () => sortBookmarks(bookmarks, sort),
    [bookmarks, sort],
  );

  const count = sorted.length;
  const isFiltered = Boolean(
    activeName || activeTag || query || favorite || activeCollectionName,
  );

  return (
    <>
      {/* En móvil el título y los controles se apilan: en una fila no caben
          sin que el selector de orden encoja hasta ser intocable. */}
      <div className="mb-5 mt-5 flex flex-col items-stretch gap-3 border-b border-line pb-4 md:mt-[26px] md:flex-row md:items-end md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="font-mono text-[20px] font-bold tracking-[-.01em] text-txt-bright md:text-[24px]">
            <span className="text-neon">&gt;</span> {title}
          </h1>
          <div className="mt-[6px] font-mono text-[12px] text-txt-dim">
            mostrando <b className="text-neon">{count}</b>{" "}
            {count === 1 ? "entrada" : "entradas"} ·{" "}
            {isFiltered ? (
              <>
                {"filtros: "}
                {favorite && <b className="text-amber">★ favoritos</b>}
                {activeCollectionName && (
                  <b className="text-cyan"> ▤ {activeCollectionName}</b>
                )}
                {activeName && <b className="text-neon"> {activeName}</b>}
                {activeTag && <b className="text-cyan"> #{activeTag}</b>}
                {query && <b className="text-txt-bright"> “{query}”</b>}
                {" · "}
                <Link
                  href="/app"
                  scroll={false}
                  className="text-rose hover:underline"
                >
                  limpiar
                </Link>
              </>
            ) : (
              "sin filtros"
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-[10px] md:justify-start">
          <select
            value={sort}
            onChange={(e) => changeSort(e.target.value as SortKey)}
            aria-label="Ordenar"
            className="min-h-[44px] cursor-pointer rounded-lg border border-line bg-panel px-[11px] py-[9px] font-mono text-[12px] text-txt-dim focus:border-neon-dim focus:outline-none md:min-h-0"
          >
            <option value="recent">recientes ↓</option>
            <option value="alpha">alfabético A–Z</option>
            <option value="category">por categoría</option>
          </select>

          <div className="inline-flex rounded-lg border border-line bg-panel p-[3px]">
            <ViewButton
              active={view === "cards"}
              onClick={() => changeView("cards")}
              label="Vista de tarjetas"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </ViewButton>
            <ViewButton
              active={view === "list"}
              onClick={() => changeView("list")}
              label="Vista de lista"
              strokeLinecap="round"
            >
              <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
            </ViewButton>
          </div>
        </div>
      </div>

      {count === 0 ? (
        <div className="py-[70px] text-center font-mono text-txt-mute">
          <div className="mb-[6px] text-[14px] text-rose">
            {isFiltered ? "// sin resultados" : "// sin entradas"}
          </div>
          {isFiltered
            ? "Prueba con otro término o quita los filtros activos."
            : "Aún no has guardado nada. Pulsa «Añadir web» para empezar."}
        </div>
      ) : view === "cards" ? (
        // `min(320px,100%)` evita que la pista mínima desborde en pantallas
        // estrechas: por debajo de 320px la card se encoge en vez de salirse.
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr))] md:gap-[18px]">
          {sorted.map((b) => (
            <BookmarkCard
              key={b.id}
              bookmark={b}
              pending={pendingId === b.id}
              onDelete={onDelete}
              onOpen={setSelected}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-line bg-bg-2">
          {sorted.map((b) => (
            <BookmarkRow
              key={b.id}
              bookmark={b}
              pending={pendingId === b.id}
              onDelete={onDelete}
              onOpen={setSelected}
            />
          ))}
        </div>
      )}

      <BookmarkDetailDialog
        bookmark={selected}
        categories={categories}
        collections={collections}
        onClose={() => setSelected(null)}
        onDelete={onDelete}
      />
    </>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  strokeLinecap,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  strokeLinecap?: "round";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "grid min-h-[38px] min-w-[44px] place-items-center rounded-md px-[9px] py-[7px] transition-colors md:min-h-0 md:min-w-0",
        active
          ? "bg-panel-2 text-neon shadow-[inset_0_0_0_1px_var(--line)]"
          : "text-txt-mute hover:text-txt",
      )}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap={strokeLinecap}
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
