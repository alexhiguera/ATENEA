"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  type ActionResult,
  createCategory,
  updateCategory,
} from "@/lib/categories/actions";
import { DEFAULT_CATEGORY_COLOR } from "@/lib/categories/helpers";
import type { Category } from "@/lib/supabase/types";

export type DialogState =
  | { mode: "create" }
  | { mode: "edit"; category: Category };

type Props = {
  /** null = cerrado. */
  state: DialogState | null;
  onClose: () => void;
};

export function CategoryDialog({ state, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [color, setColor] = useState<string>(DEFAULT_CATEGORY_COLOR);
  const [name, setName] = useState("");
  const [error, setError] = useState<ActionResult & { ok: false }>();
  const [pending, startTransition] = useTransition();

  // Sincroniza el <dialog> nativo con el estado y precarga datos al editar.
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;

    if (state) {
      setError(undefined);
      if (state.mode === "edit") {
        setName(state.category.name);
        setColor(state.category.color);
      } else {
        setName("");
        setColor(DEFAULT_CATEGORY_COLOR);
      }
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [state]);

  if (!state) return null;

  const isEdit = state.mode === "edit";

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = isEdit
        ? await updateCategory(state.category.id, formData)
        : await createCategory(formData);
      if (result.ok) {
        onClose();
      } else {
        setError(result);
      }
    });
  };

  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClose={onClose}
      aria-labelledby="cat-dialog-title"
      className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-[14px] border border-line bg-panel p-0 text-txt backdrop:bg-[rgba(5,8,13,.72)] backdrop:backdrop-blur-sm"
    >
      <form onSubmit={onSubmit}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2
            id="cat-dialog-title"
            className="flex items-center gap-2 font-mono text-[15px] text-txt-bright"
          >
            <span className="text-neon">{isEdit ? "~" : "+"}</span>
            {isEdit ? "editar categoría" : "nueva categoría"}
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

        <div className="flex flex-col gap-5 p-5">
          <div>
            <label
              htmlFor="cat-name"
              className="mb-2 block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim"
            >
              Nombre
            </label>
            <input
              id="cat-name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoFocus
              placeholder="p. ej. Productividad"
              className="w-full rounded-lg border border-line bg-bg-2 px-3 py-[10px] font-mono text-[13.5px] text-txt focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none"
            />
            {error?.fields?.name && (
              <p className="mt-1.5 font-mono text-[11px] text-rose">
                {error.fields.name}
              </p>
            )}
          </div>

          <div>
            <span className="mb-2 block font-mono text-[11px] uppercase tracking-[.08em] text-txt-dim">
              Color
            </span>
            <ColorPicker value={color} onChange={setColor} />
          </div>

          {error && !error.fields && (
            <p className="font-mono text-[12px] text-rose">{error.error}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-line px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line px-4 py-2 font-mono text-[13px] text-txt-dim hover:border-txt-mute hover:text-txt"
          >
            cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-neon px-5 py-2 font-mono text-[13px] font-bold text-bg transition-colors hover:bg-[#b4ff1a] disabled:opacity-60"
          >
            {pending ? "guardando…" : isEdit ? "guardar" : "crear"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
