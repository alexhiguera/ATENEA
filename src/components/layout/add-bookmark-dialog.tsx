"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { type ActionResult, createBookmark } from "@/lib/bookmarks/actions";
import type { BookmarkMeta } from "@/lib/bookmarks/fetch-meta";
import { displayHost } from "@/lib/bookmarks/url";
import type { Category } from "@/lib/supabase/types";
import { MAX_TAGS_PER_BOOKMARK, normalizeTagName } from "@/lib/tags/helpers";

type Props = {
  /** false = cerrado. */
  open: boolean;
  categories: Pick<Category, "id" | "name">[];
  onClose: () => void;
};

export function AddBookmarkDialog({ open, categories, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [meta, setMeta] = useState<BookmarkMeta | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<ActionResult & { ok: false }>();
  const [pending, startTransition] = useTransition();

  // Sincroniza el <dialog> nativo con el estado y resetea al abrir.
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;

    if (open) {
      setUrl("");
      setCategoryId("");
      setTags([]);
      setTagInput("");
      setMeta(null);
      setFetching(false);
      setFetchError(null);
      setSaveError(undefined);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  if (!open) return null;

  const addTag = () => {
    const name = normalizeTagName(tagInput);
    setTagInput("");
    if (!name || tags.includes(name) || tags.length >= MAX_TAGS_PER_BOOKMARK) {
      return;
    }
    setTags([...tags, name]);
  };

  const removeTag = (name: string) => setTags(tags.filter((t) => t !== name));

  const onFetch = async () => {
    if (url.trim().length === 0) {
      setFetchError("Introduce una URL.");
      return;
    }
    setFetching(true);
    setFetchError(null);
    setMeta(null);
    try {
      const res = await fetch("/api/fetch-meta", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (json.ok) {
        setMeta(json.meta as BookmarkMeta);
      } else {
        setFetchError(json.error ?? "No se pudieron extraer los metadatos.");
      }
    } catch {
      setFetchError("No se pudo conectar con el servicio de metadatos.");
    } finally {
      setFetching(false);
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.set("url", url);
    formData.set("title", meta?.title ?? "");
    formData.set("description", meta?.description ?? "");
    formData.set("favicon_url", meta?.faviconUrl ?? "");
    formData.set("screenshot_url", meta?.screenshotUrl ?? "");
    formData.set("category_id", categoryId);
    formData.set("tags", tags.join(","));

    startTransition(async () => {
      const result = await createBookmark(formData);
      if (result.ok) {
        onClose();
      } else {
        setSaveError(result);
      }
    });
  };

  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClose={onClose}
      aria-labelledby="add-dialog-title"
      className="m-auto w-[min(520px,calc(100vw-2rem))] rounded-[14px] border border-line bg-panel p-0 text-txt backdrop:bg-[rgba(5,8,13,.72)] backdrop:backdrop-blur-sm"
    >
      <form onSubmit={onSubmit}>
        <div className="flex items-center justify-between border-b border-line px-5 py-[18px]">
          <h2
            id="add-dialog-title"
            className="flex items-center gap-2 font-mono text-[15px] text-txt-bright"
          >
            <span className="text-neon">+</span> nueva entrada
          </h2>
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

        <div className="flex flex-col gap-4 p-5">
          {/* URL + fetch */}
          <div>
            <label
              htmlFor="bm-url"
              className="mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim"
            >
              URL del sitio
            </label>
            <div className="flex gap-2">
              <input
                id="bm-url"
                name="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void onFetch();
                  }
                }}
                autoFocus
                placeholder="https://..."
                className="w-full rounded-lg border border-line bg-bg-2 px-[13px] py-[11px] font-mono text-[13.5px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void onFetch()}
                disabled={fetching}
                className="whitespace-nowrap rounded-lg border border-neon-dim bg-panel-2 px-4 font-mono text-[12.5px] font-bold text-neon transition-colors hover:bg-[rgba(159,239,0,.1)] disabled:opacity-60"
              >
                ⟳ fetch
              </button>
            </div>
            {(saveError?.fields?.url || fetchError) && (
              <p className="mt-[7px] font-mono text-[11px] text-rose">
                {saveError?.fields?.url ?? fetchError}
              </p>
            )}
          </div>

          {/* Estado de carga */}
          {fetching && (
            <div className="flex items-center gap-[9px] px-[2px] py-[6px] font-mono text-[12px] text-txt-dim">
              <span className="inline-block h-[13px] w-[13px] animate-spin rounded-full border-2 border-line border-t-neon motion-reduce:animate-none" />
              extrayendo metadata vía Microlink…
            </div>
          )}

          {/* Preview en vivo */}
          {meta && !fetching && (
            <div className="flex items-start gap-3 rounded-[10px] border border-line bg-bg-2 p-[13px]">
              {/* biome-ignore lint/performance/noImgElement: preview remoto sin configurar next/image (Fase 2) */}
              <img
                src={meta.screenshotUrl ?? meta.faviconUrl ?? ""}
                alt=""
                className="h-[60px] w-[88px] shrink-0 rounded-md border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d] object-cover"
                onError={(e) => {
                  e.currentTarget.style.visibility = "hidden";
                }}
              />
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-semibold text-txt-bright">
                  {meta.title}
                </div>
                <div className="my-[2px] font-mono text-[11px] text-cyan">
                  {displayHost(meta.url)}
                </div>
                {meta.description && (
                  <div className="line-clamp-2 text-[11.5px] leading-[1.45] text-txt-dim">
                    {meta.description}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Categoría */}
          <div>
            <label
              htmlFor="bm-category"
              className="mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim"
            >
              Categoría
            </label>
            <select
              id="bm-category"
              name="category_id"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-line bg-bg-2 px-[13px] py-[11px] font-mono text-[13.5px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none"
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
            <span className="mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim">
              Tags
            </span>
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

          {saveError && !saveError.fields && (
            <p className="font-mono text-[12px] text-rose">{saveError.error}</p>
          )}
        </div>

        <div className="flex justify-end gap-[10px] border-t border-line px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim hover:border-txt-mute hover:text-txt"
          >
            cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-neon px-5 py-[10px] font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a] disabled:opacity-60"
          >
            {pending ? "guardando…" : "guardar entrada"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
