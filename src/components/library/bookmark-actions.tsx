"use client";

import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";

type Props = {
  bookmark: BookmarkWithCategory;
  pending: boolean;
  onDelete: (id: string) => void;
};

/** Acciones por bookmark: abrir en pestaña nueva y eliminar. */
export function BookmarkActions({ bookmark, pending, onDelete }: Props) {
  const iconBtn =
    "grid place-items-center rounded-md p-1 text-txt-mute transition-colors hover:bg-panel-2";

  return (
    <span className="flex gap-[3px]">
      <a
        href={bookmark.url}
        target="_blank"
        rel="noreferrer noopener"
        title="Abrir en pestaña nueva"
        className={`${iconBtn} hover:text-neon`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <path d="M15 3h6v6M10 14L21 3" />
        </svg>
        <span className="sr-only">Abrir {bookmark.title ?? bookmark.url}</span>
      </a>
      <button
        type="button"
        disabled={pending}
        onClick={() => onDelete(bookmark.id)}
        title="Eliminar"
        aria-label={`Eliminar ${bookmark.title ?? bookmark.url}`}
        className={`${iconBtn} hover:text-rose disabled:opacity-50`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        </svg>
      </button>
    </span>
  );
}
