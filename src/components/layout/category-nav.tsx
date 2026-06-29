"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategory } from "@/lib/categories/actions";
import type { CategoryWithCount } from "@/lib/categories/queries";
import { buildAppQuery } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { CategoryDialog, type DialogState } from "./category-dialog";

type Props = {
  categories: CategoryWithCount[];
  totalCount: number;
  activeCat: string;
};

export function CategoryNav({ categories, totalCount, activeCat }: Props) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Construye el href de una categoría preservando los demás filtros (tag, q).
  const catHref = (slug: string) => {
    const query = buildAppQuery(searchParams.entries(), { cat: slug });
    return query ? `${pathname}?${query}` : pathname;
  };

  const onDelete = (cat: CategoryWithCount) => {
    if (
      !window.confirm(
        `¿Eliminar la categoría "${cat.name}"? Los bookmarks asociados quedarán sin categoría.`,
      )
    )
      return;
    setPendingId(cat.id);
    startTransition(async () => {
      await deleteCategory(cat.id);
      setPendingId(null);
    });
  };

  return (
    <>
      <ul className="flex flex-col gap-px">
        {/* Todas */}
        <li>
          <Link
            href={catHref("all")}
            scroll={false}
            className={cn(
              "flex items-center gap-[10px] rounded-lg border px-[10px] py-[9px] text-[13.5px] transition-colors",
              activeCat === "all"
                ? "border-line bg-gradient-to-r from-[rgba(159,239,0,.10)] to-transparent text-txt-bright shadow-[inset_2px_0_0_var(--neon)]"
                : "border-transparent text-txt-dim hover:bg-panel hover:text-txt",
            )}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{ background: "#9fef00" }}
            />
            Todas
            <span
              className={cn(
                "ml-auto font-mono text-[11px]",
                activeCat === "all" ? "text-neon" : "text-txt-mute",
              )}
            >
              {totalCount}
            </span>
          </Link>
        </li>

        {categories.map((c) => {
          const isActive = activeCat === c.slug;
          return (
            <li key={c.id} className="group/cat relative">
              <Link
                href={catHref(c.slug)}
                scroll={false}
                className={cn(
                  "flex items-center gap-[10px] rounded-lg border px-[10px] py-[9px] text-[13.5px] transition-colors",
                  isActive
                    ? "border-line bg-gradient-to-r from-[rgba(159,239,0,.10)] to-transparent text-txt-bright shadow-[inset_2px_0_0_var(--neon)]"
                    : "border-transparent text-txt-dim hover:bg-panel hover:text-txt",
                )}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{ background: c.color }}
                />
                <span className="truncate">{c.name}</span>

                {/* Contador (se oculta al pasar el ratón para dejar sitio a las acciones) */}
                <span
                  className={cn(
                    "ml-auto font-mono text-[11px] group-hover/cat:hidden",
                    isActive ? "text-neon" : "text-txt-mute",
                  )}
                >
                  {pendingId === c.id ? "…" : c.count}
                </span>
              </Link>

              {/* Acciones (editar / eliminar) */}
              <div className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 group-hover/cat:flex">
                <button
                  type="button"
                  aria-label={`Editar ${c.name}`}
                  onClick={() => setDialog({ mode: "edit", category: c })}
                  className="grid place-items-center rounded-md p-1 text-txt-mute hover:bg-panel-2 hover:text-neon"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ${c.name}`}
                  onClick={() => onDelete(c)}
                  className="grid place-items-center rounded-md p-1 text-txt-mute hover:bg-panel-2 hover:text-rose"
                >
                  <svg
                    width="13"
                    height="13"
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
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => setDialog({ mode: "create" })}
        className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-line px-[10px] py-[9px] text-[12.5px] text-txt-mute transition-colors hover:border-neon-dim hover:text-neon"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nueva categoría
      </button>

      <CategoryDialog state={dialog} onClose={() => setDialog(null)} />
    </>
  );
}
