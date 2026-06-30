"use client";

import { useEffect } from "react";

/** Evento que abre el modal "Añadir web" (lo escucha AddBookmarkButton). */
export const ADD_BOOKMARK_EVENT = "atenea:add-bookmark";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Atajos de teclado globales de la biblioteca (Fase 7):
 *   ⌘/Ctrl+K → enfoca el buscador.
 *   N        → abre "Añadir web" (si no estás escribiendo en un campo).
 * No renderiza nada.
 */
export function KeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document
          .querySelector<HTMLInputElement>('input[type="search"]')
          ?.focus();
        return;
      }

      if (
        e.key.toLowerCase() === "n" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isTypingTarget(e.target)
      ) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(ADD_BOOKMARK_EVENT));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return null;
}
