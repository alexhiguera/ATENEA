"use client";

import { useState } from "react";
import { faviconInitial } from "@/lib/bookmarks/format";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import { displayHost } from "@/lib/bookmarks/url";
import { BookmarkActions } from "./bookmark-actions";
import { FavoriteButton } from "./favorite-button";

type Props = {
  bookmark: BookmarkWithCategory;
  pending: boolean;
  onDelete: (id: string) => void;
  onOpen: (bookmark: BookmarkWithCategory) => void;
};

const FALLBACK_COLOR = "#9fef00";

export function BookmarkRow({ bookmark, pending, onDelete, onOpen }: Props) {
  const [iconError, setIconError] = useState(false);

  const host = displayHost(bookmark.url);
  const title = bookmark.title ?? host;
  const color = bookmark.category?.color ?? FALLBACK_COLOR;
  const catLabel = bookmark.category?.name ?? "Sin categoría";
  const showIcon = bookmark.favicon_url && !iconError;

  return (
    <article className="group relative flex min-h-[60px] items-center border-b border-line px-4 transition-colors last:border-b-0 hover:bg-panel before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-neon before:opacity-0 before:transition-opacity hover:before:opacity-100">
      <div className="grid w-full items-center gap-[18px] [grid-template-columns:1fr_auto] md:[grid-template-columns:200px_190px_minmax(0,1fr)_140px_96px]">
        {/* Nombre */}
        <div className="flex min-w-0 items-center gap-[11px]">
          <span
            className="grid h-[30px] w-[30px] shrink-0 place-items-center overflow-hidden rounded-[7px] font-mono text-[13px] font-bold text-bg"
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
            className="truncate text-left text-[14px] font-semibold text-txt-bright transition-colors hover:text-neon"
          >
            {title}
          </button>
        </div>

        {/* URL */}
        <span className="hidden truncate font-mono text-[11.5px] text-cyan md:block">
          {host}
        </span>

        {/* Descripción */}
        <span className="hidden truncate text-[12.5px] text-txt-dim md:block">
          {bookmark.description}
        </span>

        {/* Categoría */}
        <span className="hidden items-center justify-end gap-[7px] font-mono text-[11px] text-txt-dim md:flex">
          <span
            className="h-2 w-2 rounded-[2px]"
            style={{ background: color }}
          />
          {catLabel}
        </span>

        {/* Favorito (siempre visible) · estado / acciones (al pasar el ratón) */}
        <div className="flex items-center justify-end gap-1">
          <FavoriteButton
            id={bookmark.id}
            isFavorite={bookmark.is_favorite}
            title={title}
          />
          <div className="relative flex items-center justify-end">
            <span className="flex items-center gap-[5px] font-mono text-[9.5px] text-neon transition-opacity group-hover:opacity-0 group-focus-within:opacity-0">
              <span className="h-[6px] w-[6px] rounded-full bg-neon shadow-[0_0_6px_var(--neon)]" />
              {bookmark.status.toUpperCase()}
            </span>
            <span className="absolute right-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <BookmarkActions
                bookmark={bookmark}
                pending={pending}
                onDelete={onDelete}
              />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
