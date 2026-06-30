"use client";

import { useState } from "react";
import { faviconInitial, relativeTime } from "@/lib/bookmarks/format";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import { displayHost } from "@/lib/bookmarks/url";
import { BookmarkActions } from "./bookmark-actions";
import { FavoriteButton } from "./favorite-button";
import { TagChip } from "./tag-chip";

type Props = {
  bookmark: BookmarkWithCategory;
  pending: boolean;
  onDelete: (id: string) => void;
  onOpen: (bookmark: BookmarkWithCategory) => void;
};

const FALLBACK_COLOR = "#9fef00";

export function BookmarkCard({ bookmark, pending, onDelete, onOpen }: Props) {
  const [shotError, setShotError] = useState(false);
  const [iconError, setIconError] = useState(false);

  const host = displayHost(bookmark.url);
  const title = bookmark.title ?? host;
  const color = bookmark.category?.color ?? FALLBACK_COLOR;
  const catLabel = bookmark.category?.name ?? "Sin categoría";
  const showShot = bookmark.screenshot_url && !shotError;
  const showIcon = bookmark.favicon_url && !iconError;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-gradient-to-b from-panel to-bg-2 transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-[3px] hover:border-[rgba(159,239,0,.35)] hover:shadow-[0_14px_40px_rgba(0,0,0,.5),0_0_24px_var(--neon-glow)]">
      {/* Preview (abre el detalle al pulsar) */}
      <button
        type="button"
        onClick={() => onOpen(bookmark)}
        className="relative block h-[148px] w-full overflow-hidden border-b border-line text-left"
      >
        <span className="sr-only">Ver detalle de {title}</span>
        {showShot ? (
          // biome-ignore lint/performance/noImgElement: preview remoto sin configurar next/image (Fase 3)
          <img
            src={bookmark.screenshot_url ?? ""}
            alt=""
            className="h-full w-full object-cover"
            onError={() => setShotError(true)}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#1a2535] to-[#0d141d]" />
        )}

        <span className="absolute left-[11px] top-[11px] z-[2] flex items-center gap-[6px] rounded-md border border-line bg-[rgba(11,16,25,.78)] px-[9px] py-1 font-mono text-[10.5px] font-medium text-txt backdrop-blur-[8px]">
          <span
            className="h-[7px] w-[7px] rounded-[2px]"
            style={{ background: color }}
          />
          {catLabel}
        </span>

        <span className="absolute right-[11px] top-[11px] z-[2] flex items-center gap-[5px] rounded-md border border-[rgba(159,239,0,.3)] bg-[rgba(11,16,25,.78)] px-2 py-[3px] font-mono text-[9.5px] tracking-[.06em] text-neon backdrop-blur-[8px]">
          <span className="h-[6px] w-[6px] rounded-full bg-neon shadow-[0_0_6px_var(--neon)]" />
          {bookmark.status.toUpperCase()}
        </span>

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-40% to-[rgba(11,16,25,.55)]" />
      </button>

      {/* Cuerpo */}
      <div className="flex flex-col gap-[5px] px-4 pb-4 pt-[15px]">
        <div className="flex items-center gap-[10px]">
          <span
            className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-[7px] font-mono text-[13px] font-bold text-bg"
            style={{ background: color }}
          >
            {showIcon ? (
              // biome-ignore lint/performance/noImgElement: favicon remoto sin configurar next/image (Fase 3)
              <img
                src={bookmark.favicon_url ?? ""}
                alt=""
                className="h-full w-full object-cover"
                onError={() => setIconError(true)}
              />
            ) : (
              faviconInitial(bookmark.title, bookmark.url)
            )}
          </span>
          <button
            type="button"
            onClick={() => onOpen(bookmark)}
            className="truncate text-left text-[15px] font-semibold leading-[1.2] tracking-[-.01em] text-txt-bright transition-colors hover:text-neon"
          >
            {title}
          </button>
        </div>

        <span className="mb-[3px] flex items-center gap-[5px] truncate font-mono text-[11.5px] text-cyan">
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0 opacity-70"
            aria-hidden="true"
          >
            <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
            <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
          </svg>
          {host}
        </span>

        {bookmark.description && (
          <p className="line-clamp-3 text-[13px] leading-[1.55] text-txt-dim">
            {bookmark.description}
          </p>
        )}

        {bookmark.tags.length > 0 && (
          <div className="mt-[9px] flex flex-wrap gap-[5px]">
            {bookmark.tags.map((t) => (
              <TagChip key={t.id} name={t.name} variant="inline" />
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-line pt-[11px] font-mono text-[10.5px] text-txt-mute">
          <span>added {relativeTime(bookmark.created_at)}</span>
          <span className="flex items-center">
            <FavoriteButton
              id={bookmark.id}
              isFavorite={bookmark.is_favorite}
              title={title}
            />
            <span className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <BookmarkActions
                bookmark={bookmark}
                pending={pending}
                onDelete={onDelete}
              />
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
