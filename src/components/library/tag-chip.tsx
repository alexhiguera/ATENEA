"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { buildAppQuery } from "@/lib/filters";
import { cn } from "@/lib/utils";

type Props = {
  name: string;
  count?: number;
  variant?: "cloud" | "inline";
};

/**
 * Chip de etiqueta clicable. Alterna `?tag=` preservando el resto de filtros.
 * `cloud` = pill del sidebar (con contador); `inline` = chip compacto de tarjeta.
 */
export function TagChip({ name, count, variant = "cloud" }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("tag") === name;

  const query = buildAppQuery(searchParams.entries(), {
    tag: active ? null : name,
  });
  const href = query ? `${pathname}?${query}` : pathname;

  const base =
    "inline-flex items-center gap-1 font-mono transition-colors before:text-txt-mute before:content-['#']";

  const styles =
    variant === "cloud"
      ? cn(
          "rounded-full border px-2 py-[3px] text-[11px]",
          active
            ? "border-cyan bg-[rgba(46,230,214,.12)] text-cyan"
            : "border-line bg-panel text-txt-dim hover:border-[rgba(46,230,214,.4)] hover:text-cyan",
        )
      : cn(
          "rounded-[5px] border px-[7px] py-[2px] text-[10.5px]",
          active
            ? "border-cyan bg-[rgba(46,230,214,.12)] text-cyan"
            : "border-line bg-bg-2 text-txt-mute hover:border-[rgba(46,230,214,.4)] hover:text-cyan",
        );

  return (
    <Link
      href={href}
      scroll={false}
      aria-pressed={active}
      className={cn(base, styles)}
    >
      {name}
      {count != null && (
        <span className={active ? "text-cyan" : "text-txt-mute"}>{count}</span>
      )}
    </Link>
  );
}
