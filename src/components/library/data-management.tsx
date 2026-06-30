"use client";

import { useRef, useState, useTransition } from "react";
import { type ImportResult, importBookmarks } from "@/lib/bookmarks/actions";

/**
 * Gestión de datos (Fase 7): importar marcadores del navegador (HTML estándar)
 * y exportar la biblioteca a JSON. Vive en el perfil.
 */
export function DataManagement() {
  const formRef = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<ImportResult>();
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setResult(undefined);
    startTransition(async () => {
      const res = await importBookmarks(formData);
      setResult(res);
      if (res.ok) formRef.current?.reset();
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Importar */}
      <form
        ref={formRef}
        onSubmit={onSubmit}
        className="rounded-[10px] border border-line bg-bg-2 p-4"
      >
        <h3 className="mb-1 font-mono text-[12px] uppercase tracking-[.08em] text-txt-dim">
          Importar
        </h3>
        <p className="mb-3 text-[12px] leading-[1.5] text-txt-mute">
          Sube el archivo <span className="font-mono">.html</span> que exporta
          tu navegador. Se omiten las que ya tengas.
        </p>
        <input
          type="file"
          name="file"
          accept=".html,.htm,text/html"
          required
          aria-label="Archivo de marcadores"
          className="mb-3 block w-full font-mono text-[11.5px] text-txt-dim file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-line file:bg-panel-2 file:px-3 file:py-[6px] file:font-mono file:text-[11.5px] file:text-neon hover:file:bg-[rgba(159,239,0,.1)]"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-neon-dim bg-panel-2 px-4 py-[9px] font-mono text-[12.5px] font-bold text-neon transition-colors hover:bg-[rgba(159,239,0,.1)] disabled:opacity-60"
        >
          {pending ? "importando…" : "importar"}
        </button>
        {result &&
          (result.ok ? (
            <p className="mt-3 font-mono text-[11.5px] text-neon">
              ✓ {result.imported} importadas
              {result.skipped > 0 && `, ${result.skipped} ya existían`}.
            </p>
          ) : (
            <p className="mt-3 font-mono text-[11.5px] text-rose">
              {result.error}
            </p>
          ))}
      </form>

      {/* Exportar */}
      <div className="rounded-[10px] border border-line bg-bg-2 p-4">
        <h3 className="mb-1 font-mono text-[12px] uppercase tracking-[.08em] text-txt-dim">
          Exportar
        </h3>
        <p className="mb-3 text-[12px] leading-[1.5] text-txt-mute">
          Descarga toda tu biblioteca en un archivo{" "}
          <span className="font-mono">JSON</span> (webs, categorías y
          etiquetas).
        </p>
        <a
          href="/api/export"
          download="atenea-export.json"
          className="inline-block rounded-lg border border-line px-4 py-[9px] font-mono text-[12.5px] text-txt-dim transition-colors hover:border-neon-dim hover:text-neon"
        >
          descargar JSON ↓
        </a>
      </div>
    </div>
  );
}
