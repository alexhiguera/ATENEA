"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { type ActionResult, createBookmark } from "@/lib/bookmarks/actions";
import type { BookmarkMeta } from "@/lib/bookmarks/fetch-meta";
import { displayHost } from "@/lib/bookmarks/url";
import type { Category } from "@/lib/supabase/types";
import { MAX_TAGS_PER_BOOKMARK, normalizeTagName } from "@/lib/tags/helpers";

type Props = {
  categories: Pick<Category, "id" | "name">[];
};

const labelCls =
  "mb-[7px] block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim";
// `text-[16px]` en móvil: por debajo, iOS Safari hace zoom al enfocar.
const fieldCls =
  "w-full rounded-lg border border-line bg-bg-2 px-[13px] py-[11px] text-[16px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none md:text-[13.5px]";

/**
 * Formulario de alta de una entrada. Vive en su propia pantalla (`/app/nuevo`)
 * en vez de en un modal: en móvil una ventana emergente tapa la navegación y se
 * comporta como una app distinta.
 *
 * El título y la descripción se rellenan solos al extraer metadatos, pero son
 * editables: Microlink acierta casi siempre y aun así el usuario manda.
 */
export function AddBookmarkForm({ categories }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [meta, setMeta] = useState<BookmarkMeta | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<ActionResult & { ok: false }>();
  const [pending, startTransition] = useTransition();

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
        const fetched = json.meta as BookmarkMeta;
        setMeta(fetched);
        // Prefill: solo se pisa lo que el usuario no haya escrito ya.
        setTitle((current) => current || fetched.title);
        setDescription((current) => current || (fetched.description ?? ""));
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
    formData.set("title", title);
    formData.set("description", description);
    formData.set("favicon_url", meta?.faviconUrl ?? "");
    formData.set("screenshot_url", meta?.screenshotUrl ?? "");
    formData.set("category_id", categoryId);
    formData.set("tags", tags.join(","));

    startTransition(async () => {
      const result = await createBookmark(formData);
      if (result.ok) {
        router.push("/app");
      } else {
        setSaveError(result);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {/* URL + fetch */}
      <div>
        <label htmlFor="bm-url" className={labelCls}>
          URL del sitio
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="bm-url"
            name="url"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void onFetch();
              }
            }}
            placeholder="https://..."
            className={`${fieldCls} font-mono`}
          />
          <button
            type="button"
            onClick={() => void onFetch()}
            disabled={fetching}
            className="min-h-[44px] whitespace-nowrap rounded-lg border border-neon-dim bg-panel-2 px-4 font-mono text-[12.5px] font-bold text-neon transition-colors hover:bg-[rgba(159,239,0,.1)] disabled:opacity-60"
          >
            ⟳ extraer datos
          </button>
        </div>
        {(saveError?.fields?.url || fetchError) && (
          <p className="mt-[7px] font-mono text-[11px] text-rose">
            {saveError?.fields?.url ?? fetchError}
          </p>
        )}
      </div>

      {fetching && (
        <div className="flex items-center gap-[9px] px-[2px] py-[6px] font-mono text-[12px] text-txt-dim">
          <span className="inline-block h-[13px] w-[13px] animate-spin rounded-full border-2 border-line border-t-neon motion-reduce:animate-none" />
          extrayendo metadata vía Microlink…
        </div>
      )}

      {/* Preview de lo extraído: la imagen que acabará en la card. */}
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
            <div className="font-mono text-[11px] text-cyan">
              {displayHost(meta.url)}
            </div>
            <div className="mt-1 font-mono text-[10.5px] text-txt-mute">
              {meta.screenshotUrl
                ? "preview encontrada"
                : "sin preview · la card usará el degradado"}
            </div>
          </div>
        </div>
      )}

      {/* Título — editable (antes solo se mostraba en la preview). */}
      <div>
        <label htmlFor="bm-title" className={labelCls}>
          Título
        </label>
        <input
          id="bm-title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Se rellena al extraer los datos"
          className={fieldCls}
        />
        {saveError?.fields?.title && (
          <p className="mt-[7px] font-mono text-[11px] text-rose">
            {saveError.fields.title}
          </p>
        )}
      </div>

      {/* Descripción — editable. */}
      <div>
        <label htmlFor="bm-description" className={labelCls}>
          Descripción
        </label>
        <textarea
          id="bm-description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Se rellena al extraer los datos"
          className={`${fieldCls} resize-y leading-[1.5]`}
        />
      </div>

      {/* Categoría */}
      <div>
        <label htmlFor="bm-category" className={labelCls}>
          Categoría
        </label>
        <select
          id="bm-category"
          name="category_id"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className={`${fieldCls} min-h-[44px] font-mono`}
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
            className="min-w-[90px] flex-1 bg-transparent font-mono text-[16px] text-txt placeholder:text-txt-mute focus:outline-none md:text-[12px]"
          />
        </div>
      </div>

      {saveError && !saveError.fields && (
        <p className="font-mono text-[12px] text-rose">{saveError.error}</p>
      )}

      {/* En móvil el botón principal ocupa todo el ancho y va primero. */}
      <div className="mt-2 flex flex-col-reverse gap-[10px] border-t border-line pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/app")}
          className="min-h-[44px] rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim hover:border-txt-mute hover:text-txt"
        >
          cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[44px] rounded-lg bg-neon px-5 py-[10px] font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a] disabled:opacity-60"
        >
          {pending ? "guardando…" : "guardar entrada"}
        </button>
      </div>
    </form>
  );
}
