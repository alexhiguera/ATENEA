"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";
const STORAGE_KEY = "atenea:theme";

/**
 * Conmutador de tema claro/oscuro (Fase 8). El tema inicial lo fija el script
 * anti-parpadeo de layout.tsx; aquí solo lo leemos y lo alternamos, guardando
 * la preferencia en localStorage.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(
      document.documentElement.dataset.theme === "light" ? "light" : "dark",
    );
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage puede no estar disponible; el cambio en memoria basta.
    }
    setTheme(next);
  };

  const toLight = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Cambiar a tema ${toLight ? "claro" : "oscuro"}`}
      title={`Tema ${toLight ? "claro" : "oscuro"}`}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-lg border border-line text-txt-dim transition-colors hover:border-neon-dim hover:text-neon",
        className,
      )}
    >
      {toLight ? (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}
