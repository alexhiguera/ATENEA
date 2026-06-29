"use client";

import { useState } from "react";
import type { Category } from "@/lib/supabase/types";
import { AddBookmarkDialog } from "./add-bookmark-dialog";

type Props = {
  categories: Pick<Category, "id" | "name">[];
};

/** Botón "Añadir web" + modal asociado (estado cliente). */
export function AddBookmarkButton({ categories }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] bg-neon px-[18px] py-[13px] text-[14px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a] active:scale-[.97]"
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
