"use client";

import { useEffect, useState } from "react";
import { ADD_BOOKMARK_EVENT } from "@/components/library/keyboard-shortcuts";
import type { Category } from "@/lib/supabase/types";
import { AddBookmarkDialog } from "./add-bookmark-dialog";

type Props = {
  categories: Pick<Category, "id" | "name">[];
};

/** Botón "Añadir web" + modal asociado (estado cliente). */
export function AddBookmarkButton({ categories }: Props) {
  const [open, setOpen] = useState(false);

  // Atajo de teclado "N": abre el modal (ver KeyboardShortcuts).
  useEffect(() => {
    const open = () => setOpen(true);
    window.addEventListener(ADD_BOOKMARK_EVENT, open);
    return () => window.removeEventListener(ADD_BOOKMARK_EVENT, open);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        // En móvil esta acción vive en el centro de la tab bar (AppShell), así
        // que aquí se oculta. El diálogo sigue montado y lo abre el evento.
        className="hidden cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] bg-neon px-[18px] py-[13px] text-[14px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a] active:scale-[.97] md:inline-flex"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Añadir web
      </button>

      <AddBookmarkDialog
        open={open}
        categories={categories}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
