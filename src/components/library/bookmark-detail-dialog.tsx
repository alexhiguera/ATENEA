"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  type ActionResult,
  refetchMeta,
  updateBookmark,
} from "@/lib/bookmarks/actions";
import { faviconInitial, relativeTime } from "@/lib/bookmarks/format";
import type { BookmarkWithCategory } from "@/lib/bookmarks/queries";
import { displayHost } from "@/lib/bookmarks/url";
import {
  getBookmarkCollections,
  setBookmarkCollections,
} from "@/lib/collections/actions";
import { renderMarkdown } from "@/lib/markdown";
import type { Category } from "@/lib/supabase/types";
import { MAX_TAGS_PER_BOOKMARK, normalizeTagName } from "@/lib/tags/helpers";
import { FavoriteButton } from "./favorite-button";
import { TagChip } from "./tag-chip";

type Props = {
  /** null = cerrado. */
  bookmark: BookmarkWithCategory | null;
  categories: Pick<Category, "id" | "name">[];
  collections: { id: string; name: string }[];
  onClose: () => void;
  onDelete: (id: string) => void;
};

const labelCls =
  "mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim";
const fieldCls =
  "w-full rounded-lg border border-line bg-bg-2 px-[13px] py-[11px] text-[13.5px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none";

export function BookmarkDetailDialog({
  bookmark,
  categories,
  collections,
  onClose,
  onDelete,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(false);

  // Campos de edición
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [collectionIds, setCollectionIds] = useState<string[]>([]);

  const [refetching, setRefetching] = useState(false);
  const [refetchMsg, setRefetchMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [shotError, setShotError] = useState(false);
  const [pending, startTransition] = useTransition();

  // Sincroniza el <dialog> y rellena el formulario al abrir/cambiar de entrada.
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (bookmark) {
      setEditing(false);
      setTitle(bookmark.title ?? "");
      setDescription(bookmark.description ?? "");
      setCategoryId(bookmark.category?.id ?? "");
      setNotes(bookmark.notes ?? "");
      setTags(bookmark.tags.map((t) => t.name));
      setTagInput("");
      setFaviconUrl(bookmark.favicon_url ?? "");
      setScreenshotUrl(bookmark.screenshot_url ?? "");
      setCollectionIds([]);
      getBookmarkCollections(bookmark.id).then(setCollectionIds);
      setRefetchMsg(null);
      setSaveError(null);
      setShotError(false);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [bookmark]);

  const notesHtml = useMemo(
    () => (bookmark?.notes ? renderMarkdown(bookmark.notes) : ""),
    [bookmark?.notes],
  );

  if (!bookmark) return null;

  const host = displayHost(bookmark.url);
  const heading = bookmark.title ?? host;
  const color = bookmark.category?.color ?? "#9fef00";
  const showShot = screenshotUrl && !shotError;

  const addTag = () => {
    const name = normalizeTagName(tagInput);
    setTagInput("");
    if (!name || tags.includes(name) || tags.length >= MAX_TAGS_PER_BOOKMARK)
      return;
    setTags([...tags, name]);
  };
  const removeTag = (name: string) => setTags(tags.filter((t) => t !== name));

  const toggleCollection = (id: string) =>
    setCollectionIds((ids) =>
      ids.includes(id) ? ids.filter((c) => c !== id) : [...ids, id],
    );

  const onRefetch = async () => {
    setRefetching(true);
    setRefetchMsg(null);
    const res = await refetchMeta(bookmark.id);
    setRefetching(false);
    if (res.ok) {
      setTitle(res.meta.title ?? title);
      setDescription(res.meta.description ?? description);
      setFaviconUrl(res.meta.faviconUrl ?? "");
      setScreenshotUrl(res.meta.screenshotUrl ?? "");
      setShotError(false);
      setRefetchMsg(
        "Metadatos actualizados. Revisa y guarda para conservarlos.",
      );
    } else {
      setRefetchMsg(res.error);
    }
  };

  const onSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    fd.set("id", bookmark.id);
    fd.set("title", title);
    fd.set("description", description);
    fd.set("category_id", categoryId);
    fd.set("notes", notes);
    fd.set("favicon_url", faviconUrl);
    fd.set("screenshot_url", screenshotUrl);
    fd.set("tags", tags.join(","));
    startTransition(async () => {
      const result: ActionResult = await updateBookmark(fd);
      if (!result.ok) {
        setSaveError(result.error);
        return;
      }
      await setBookmarkCollections(bookmark.id, collectionIds);
      onClose();
    });
  };

  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClose={onClose}
      aria-labelledby="detail-dialog-title"
      className="m-auto w-[min(680px,calc(100vw-2rem))] rounded-[14px] border border-line bg-panel p-0 text-txt backdrop:bg-[rgba(5,8,13,.72)] backdrop:backdrop-blur-sm"
    >
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-[16px]">
        <div className="flex min-w-0 items-center gap-[10px]">
          <span
            className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-[7px] font-mono text-[13px] font-bold text-bg"
            style={{ background: color }}
          >
            {faviconUrl && !editing ? (
              // biome-ignore lint/performance/noImgElement: favicon remoto (Fase 5)
              <img
                src={faviconUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              faviconInitial(bookmark.title, bookmark.url)
            )}
          </span>
          <h2
            id="detail-dialog-title"
            className="truncate font-mono text-[15px] text-txt-bright"
          >
            {editing ? "editar entrada" : heading}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <FavoriteButton
            id={bookmark.id}
            isFavorite={bookmark.is_favorite}
            title={heading}
            size={16}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md p-1 text-txt-mute hover:bg-panel-2 hover:text-rose"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Preview grande */}
      <div className="relative h-[220px] overflow-hidden border-b border-line">
        {showShot ? (
          // biome-ignore lint/performance/noImgElement: preview remoto (Fase 5)
          <img
            src={screenshotUrl}
            alt=""
            className="h-full w-full object-cover object-top"
            onError={() => setShotError(true)}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#1a2535] to-[#0d141d]" />
        )}
        <span className="absolute left-[13px] top-[13px] flex items-center gap-[6px] rounded-md border border-line bg-[rgba(11,16,25,.78)] px-[9px] py-1 font-mono text-[10.5px] text-txt backdrop-blur-[8px]">
          <span
            className="h-[7px] w-[7px] rounded-[2px]"
            style={{ background: color }}
          />
          {bookmark.category?.name ?? "Sin categoría"}
        </span>
      </div>

      {editing ? (
        /* ---------------------------- MODO EDICIÓN --------------------------- */
        <form onSubmit={onSave}>
          <div className="flex max-h-[46vh] flex-col gap-4 overflow-y-auto p-5">
            {/* URL (solo lectura) + re-fetch */}
            <div>
              <span className={labelCls}>URL (no editable)</span>
              <div className="flex gap-2">
                <span className="flex-1 truncate rounded-lg border border-line bg-bg px-[13px] py-[11px] font-mono text-[12.5px] text-cyan">
                  {bookmark.url}
                </span>
                <button
                  type="button"
                  onClick={() => void onRefetch()}
                  disabled={refetching}
                  className="whitespace-nowrap rounded-lg border border-neon-dim bg-panel-2 px-4 font-mono text-[12.5px] font-bold text-neon transition-colors hover:bg-[rgba(159,239,0,.1)] disabled:opacity-60"
                >
                  {refetching ? "…" : "⟳ re-fetch"}
                </button>
              </div>
              {refetchMsg && (
                <p className="mt-[7px] font-mono text-[11px] text-txt-dim">
                  {refetchMsg}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="ed-title" className={labelCls}>
                Título
              </label>
              <input
                id="ed-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="ed-desc" className={labelCls}>
                Descripción
              </label>
              <textarea
                id="ed-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className={`${fieldCls} resize-y`}
              />
            </div>

            <div>
              <label htmlFor="ed-cat" className={labelCls}>
                Categoría
              </label>
              <select
                id="ed-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={`${fieldCls} font-mono`}
              >
                <option value="">Sin categoría</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <span className={labelCls}>Tags</span>
              <div className="flex flex-wrap items-center gap-[6px] rounded-lg border border-line bg-bg-2 p-[9px] focus-within:border-neon-dim">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-[6px] rounded-full border border-[rgba(46,230,214,.3)] bg-[rgba(46,230,214,.1)] px-[9px] py-[3px] font-mono text-[11px] text-cyan"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      aria-label={`Quitar ${t}`}
                      className="opacity-60 hover:opacity-100"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTag();
                    } else if (
                      e.key === "Backspace" &&
                      tagInput === "" &&
                      tags.length > 0
                    ) {
                      removeTag(tags[tags.length - 1]);
                    }
                  }}
                  onBlur={addTag}
                  placeholder="añadir tag + enter"
                  aria-label="Añadir etiqueta"
                  className="min-w-[90px] flex-1 bg-transparent font-mono text-[12px] text-txt placeholder:text-txt-mute focus:outline-none"
                />
              </div>
            </div>

            {/* Listas / colecciones */}
            {collections.length > 0 && (
              <div>
                <span className={labelCls}>Listas</span>
                <div className="flex flex-wrap gap-[6px]">
                  {collections.map((c) => {
                    const on = collectionIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCollection(c.id)}
                        aria-pressed={on}
                        className={
                          on
                            ? "rounded-full border border-[rgba(46,230,214,.4)] bg-[rgba(46,230,214,.12)] px-[11px] py-[5px] font-mono text-[11.5px] text-cyan"
                            : "rounded-full border border-line bg-bg-2 px-[11px] py-[5px] font-mono text-[11.5px] text-txt-dim transition-colors hover:border-cyan hover:text-cyan"
                        }
                      >
                        {on ? "✓ " : "+ "}
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Notas (markdown) */}
            <div>
              <label htmlFor="ed-notes" className={labelCls}>
                Notas (Markdown)
              </label>
              <textarea
                id="ed-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
                placeholder="Tus apuntes… admite **negrita**, *cursiva*, `código`, listas y enlaces."
                className={`${fieldCls} resize-y font-mono text-[12.5px] leading-[1.6]`}
              />
            </div>

            {saveError && (
              <p className="font-mono text-[12px] text-rose">{saveError}</p>
            )}
          </div>

          <div className="flex justify-end gap-[10px] border-t border-line px-5 py-4">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim hover:border-txt-mute hover:text-txt"
            >
              cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-neon px-5 py-[10px] font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a] disabled:opacity-60"
            >
              {pending ? "guardando…" : "guardar cambios"}
            </button>
          </div>
        </form>
      ) : (
        /* ----------------------------- MODO VISTA ---------------------------- */
        <>
          <div className="flex max-h-[46vh] flex-col gap-4 overflow-y-auto p-5">
            <a
              href={bookmark.url}
              target="_blank"
              rel="noreferrer noopener"
              className="flex w-fit items-center gap-[6px] font-mono text-[12px] text-cyan hover:underline"
            >
              {host}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M15 3h6v6M10 14L21 3" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              </svg>
            </a>

            {bookmark.description && (
              <p className="text-[13.5px] leading-[1.6] text-txt-dim">
                {bookmark.description}
              </p>
            )}

            {bookmark.tags.length > 0 && (
              <div className="flex flex-wrap gap-[5px]">
                {bookmark.tags.map((t) => (
                  <TagChip key={t.id} name={t.name} variant="inline" />
                ))}
              </div>
            )}

            <div>
              <span className={labelCls}>Notas</span>
              {notesHtml ? (
                <div
                  className="notes-prose"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML generado por renderMarkdown (escapado, subconjunto seguro)
                  dangerouslySetInnerHTML={{ __html: notesHtml }}
                />
              ) : (
                <p className="font-mono text-[12px] text-txt-mute">
                  {"// sin notas — pulsa «editar» para añadirlas"}
                </p>
              )}
            </div>

            <div className="border-t border-line pt-3 font-mono text-[10.5px] text-txt-mute">
              añadido {relativeTime(bookmark.created_at)}
              {bookmark.updated_at !== bookmark.created_at && (
                <> · editado {relativeTime(bookmark.updated_at)}</>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-[10px] border-t border-line px-5 py-4">
            <button
              type="button"
              onClick={() => {
                onDelete(bookmark.id);
                onClose();
              }}
              className="rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim transition-colors hover:border-rose hover:text-rose"
            >
              eliminar
            </button>
            <div className="flex gap-[10px]">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim hover:border-neon-dim hover:text-neon"
              >
                abrir ↗
              </a>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-lg bg-neon px-5 py-[10px] font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a]"
              >
                editar
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
