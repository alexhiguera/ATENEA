"use client";

import { useEffect, useState, useTransition } from "react";
import { deleteBookmark } from "@/lib/bookmarks/actions";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import { cn } from "@/lib/utils";
import { BookmarkCard } from "./bookmark-card";
import { BookmarkRow } from "./bookmark-row";

type View = "cards" | "list";
const VIEW_KEY = "atenea:view";

type Props = {
  bookmarks: BookmarkWithCategory[];
  title: string;
  /** Nombre de la categoría activa, o null si no hay filtro. */
  activeName: string | null;
};

export function BookmarkLibrary({ bookmarks, title, activeName }: Props) {
  const [view, setView] = useState<View>("cards");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Recupera la preferencia de vista (no en SSR para evitar mismatch).
  useEffect(() => {
    const stored = localStorage.getItem(VIEW_KEY);
    if (stored === "cards" || stored === "list") setView(stored);
  }, []);

  const changeView = (next: View) => {
    setView(next);
    localStorage.setItem(VIEW_KEY, next);
  };

  const onDelete = (id: string) => {
    if (!window.confirm("¿Eliminar esta web de tu biblioteca?")) return;
    setPendingId(id);
    startTransition(async () => {
      await deleteBookmark(id);
      setPendingId(null);
    });
  };

  const count = bookmarks.length;

  return (
    <>
      <div className="mb-5 mt-[26px] flex items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="font-mono text-[24px] font-bold tracking-[-.01em] text-txt-bright">
            <span className="text-neon">&gt;</span> {title}
          </h1>
          <div className="mt-[6px] font-mono text-[12px] text-txt-dim">
            mostrando <b className="text-neon">{count}</b>{" "}
            {count === 1 ? "entrada" : "entradas"} ·{" "}
            {activeName ? (
              <>
                filtrando por <b className="text-neon">{activeName}</b>
              </>
            ) : (
              "sin filtros"
            )}
          </div>
        </div>

        <div className="flex items-center gap-[10px]">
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
            {activeName ? "// sin resultados" : "// sin entradas"}
          </div>
          {activeName
            ? "No hay webs en esta categoría todavía."
            : "Aún no has guardado nada. Pulsa «Añadir web» para empezar."}
        </div>
      ) : view === "cards" ? (
        <div className="grid gap-[18px] [grid-template-columns:repeat(auto-fill,minmax(320px,1fr))]">
          {bookmarks.map((b) => (
            <BookmarkCard
              key={b.id}
              bookmark={b}
              pending={pendingId === b.id}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-line bg-bg-2">
          {bookmarks.map((b) => (
            <BookmarkRow
              key={b.id}
              bookmark={b}
              pending={pendingId === b.id}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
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
        "grid place-items-center rounded-md px-[9px] py-[7px] transition-colors",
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
