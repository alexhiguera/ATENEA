"use client";

import { useState, useTransition } from "react";
import { toggleFavorite } from "@/lib/bookmarks/actions";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  isFavorite: boolean;
  title: string;
  /** Tamaño del icono en px (14 en tarjetas/filas, 18 en el detalle). */
  size?: number;
};

/**
 * Estrella para marcar/desmarcar un favorito (Fase 5). Optimista: refleja el
 * cambio al instante y revalida en segundo plano vía la Server Action.
 */
export function FavoriteButton({ id, isFavorite, title, size = 14 }: Props) {
  const [fav, setFav] = useState(isFavorite);
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    const next = !fav;
    setFav(next);
    startTransition(async () => {
      const res = await toggleFavorite(id, next);
      if (!res.ok) setFav(!next); // revierte si falla
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={fav}
      title={fav ? "Quitar de favoritos" : "Marcar como favorito"}
      aria-label={
        fav ? `Quitar ${title} de favoritos` : `Marcar ${title} como favorito`
      }
      className={cn(
        "grid place-items-center rounded-md p-1 transition-colors hover:bg-panel-2 disabled:opacity-50",
        fav ? "text-amber" : "text-txt-mute hover:text-amber",
      )}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={fav ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    </button>
  );
}
