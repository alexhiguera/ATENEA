"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { createCollection, deleteCollection } from "@/lib/collections/actions";
import type { CollectionWithCount } from "@/lib/collections/queries";
import { buildAppQuery } from "@/lib/filters";
import { cn } from "@/lib/utils";

type Props = {
  collections: CollectionWithCount[];
  activeCollection: string | null;
};

export function CollectionNav({ collections, activeCollection }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const colHref = (slug: string) => {
    const query = buildAppQuery(searchParams.entries(), { col: slug });
    return query ? `${pathname}?${query}` : pathname;
  };

  const onCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await createCollection(formData);
      if (res.ok) {
        setCreating(false);
        inputRef.current?.form?.reset();
      } else {
        setError(res.error);
      }
    });
  };

  const onDelete = (c: CollectionWithCount) => {
    if (
      !window.confirm(`¿Eliminar la lista "${c.name}"? Las webs no se borran.`)
    )
      return;
    setPendingId(c.id);
    startTransition(async () => {
      await deleteCollection(c.id);
      setPendingId(null);
    });
  };

  return (
    <>
      <ul className="flex flex-col gap-px">
        {collections.length === 0 && !creating && (
          <li className="px-2 py-1 font-mono text-[11px] text-txt-mute">
            {"// sin listas aún"}
          </li>
        )}
        {collections.map((c) => {
          const isActive = activeCollection === c.slug;
          return (
            <li key={c.id} className="group/col relative">
              <Link
                href={colHref(c.slug)}
                scroll={false}
                className={cn(
                  "flex items-center gap-[10px] rounded-lg border px-[10px] py-[8px] text-[13px] transition-colors",
                  isActive
                    ? "border-line bg-gradient-to-r from-[rgba(46,230,214,.12)] to-transparent text-txt-bright shadow-[inset_2px_0_0_var(--cyan)]"
                    : "border-transparent text-txt-dim hover:bg-panel hover:text-txt",
                )}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={cn("shrink-0", isActive ? "text-cyan" : "")}
                  aria-hidden="true"
                >
                  <path d="M3 7h7l2 2h9v9a2 2 0 0 1-2 2H3z" />
                </svg>
                <span className="truncate">{c.name}</span>
                <span
                  className={cn(
                    "ml-auto font-mono text-[11px] group-hover/col:hidden",
                    isActive ? "text-cyan" : "text-txt-mute",
                  )}
                >
                  {pendingId === c.id ? "…" : c.count}
                </span>
              </Link>
              <button
                type="button"
                aria-label={`Eliminar ${c.name}`}
                onClick={() => onDelete(c)}
                className="absolute right-2 top-1/2 hidden -translate-y-1/2 place-items-center rounded-md p-1 text-txt-mute hover:bg-panel-2 hover:text-rose group-hover/col:grid"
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
            </li>
          );
        })}
      </ul>

      {creating ? (
        <form onSubmit={onCreate} className="mt-1">
          <input
            ref={inputRef}
            name="name"
            // biome-ignore lint/a11y/noAutofocus: el input aparece tras pulsar "nueva lista"
            autoFocus
            maxLength={40}
            placeholder="nombre de la lista"
            onBlur={() => !error && setCreating(false)}
            className="w-full rounded-lg border border-line bg-bg-2 px-[10px] py-[8px] font-mono text-[12px] text-txt focus:border-neon-dim focus:outline-none"
          />
          {error && (
            <p className="mt-1 px-1 font-mono text-[10.5px] text-rose">
              {error}
            </p>
          )}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-line px-[10px] py-[8px] text-[12.5px] text-txt-mute transition-colors hover:border-cyan hover:text-cyan"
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
          Nueva lista
        </button>
      )}
    </>
  );
}
